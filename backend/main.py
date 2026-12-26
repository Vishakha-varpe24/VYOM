from pwdlib import PasswordHash
import os
from datetime import datetime, timezone
from bson import ObjectId
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, EmailStr
from pymongo import MongoClient
from pymongo.errors import PyMongoError
from typing import Optional

load_dotenv()

app = FastAPI(
    title="VYOM Environmental Intelligence API",
    description="Environmental monitoring backend for the VYOM prototype",
    version="1.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

MONGODB_URI = os.getenv("MONGODB_URI")
DATABASE_NAME = os.getenv("MONGODB_DATABASE", "vyom_db")

client = None
db = None

if MONGODB_URI:
    try:
        client = MongoClient(
            MONGODB_URI,
            serverSelectionTimeoutMS=5000,
        )
        client.admin.command("ping")
        db = client[DATABASE_NAME]
        print("MongoDB Atlas connected successfully!")
    except PyMongoError as error:
        print(f"MongoDB connection failed: {error}")
        if client:
            client.close()
        client = None
        db = None
else:
    print("MONGODB_URI is missing from .env")


class SensorReadings(BaseModel):
    temperature: float
    humidity: float
    water_level: float
    rain_detected: bool
    soil_moisture: float
    vibration: float


def get_database():
    if db is None:
        raise HTTPException(
            status_code=503,
            detail="MongoDB is not connected",
        )
    return db

password_hash = PasswordHash.recommended()


class AdminSignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: EmailStr
    password: str

@app.post("/api/auth/signup")
def admin_signup(credentials: AdminSignupRequest):
    database = get_database()

    name = credentials.name.strip()
    email = credentials.email.lower().strip()

    if len(name) < 2:
        raise HTTPException(
            status_code=400,
            detail="Please enter your full name."
        )

    if len(credentials.password) < 8:
        raise HTTPException(
            status_code=400,
            detail="Password must be at least 8 characters."
        )

    existing_admin = database["admins"].find_one({
        "email": email
    })

    if existing_admin:
        raise HTTPException(
            status_code=409,
            detail="Account already exists. Please sign in."
        )

    database["admins"].insert_one({
        "name": name,
        "email": email,
        "password_hash": password_hash.hash(
            credentials.password
        ),
        "role": "administrator",
        "created_at": datetime.now(timezone.utc)
    })

    return {
        "success": True,
        "message": "Account created successfully. Please sign in."
    }



class AdminLoginRequest(BaseModel):
    email: EmailStr
    password: str


@app.post("/api/auth/login")
def admin_login(credentials: AdminLoginRequest):
    database = get_database()
    email = credentials.email.lower().strip()

    admin = database["admins"].find_one({
        "email": email
    })

    print("DEBUG database:", database.name)
    print("DEBUG email received:", repr(email))
    print("DEBUG admin found:", admin is not None)

    if not admin:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not password_hash.verify(
        credentials.password,
        admin.get("password_hash", "")
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    print("DEBUG: Administrator login verified")

    return {
        "message": "Login successful",
        "authenticated": True,
        "name": admin.get("name", "Administrator"),
        "email": admin["email"],
        "role": admin.get("role", "administrator")
    }


@app.get("/")
def home():
    return {
        "message": "VYOM Backend is running!",
        "status": "success",
    }


@app.get("/api/health")
def health_check():
    database_connected = False

    if client is not None:
        try:
            client.admin.command("ping")
            database_connected = True
        except PyMongoError:
            pass

    return {
        "project": "VYOM",
        "status": "healthy" if database_connected else "database_disconnected",
        "database_connected": database_connected,
        "hardware_connected": False,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


@app.get("/api/sensors")
def get_sensor_data():
    # Demo readings only; no physical sensors are connected.
    return {
        "mode": "demo",
        "message": "Sample readings only; hardware is not connected.",
        "sensors": {
            "temperature": {"value": 28.0, "unit": "°C"},
            "humidity": {"value": 62.0, "unit": "%"},
            "water_level": {"value": 8.0, "unit": "cm"},
            "rain_detected": {"value": False, "unit": "boolean"},
            "soil_moisture": {"value": 42.0, "unit": "%"},
            "vibration": {"value": 0.03, "unit": "g"},
        },
    }


@app.post("/api/sensors")
def save_sensor_data(readings: SensorReadings):
    database = get_database()

    document = readings.model_dump()
    document["timestamp"] = datetime.now(timezone.utc)
    document["mode"] = "manual_test"

    try:
        result = database["sensor_readings"].insert_one(document)
        return {
            "message": "Sensor readings saved successfully",
            "id": str(result.inserted_id),
            "timestamp": document["timestamp"].isoformat(),
            "mode": "manual_test",
        }
    except PyMongoError as error:
        raise HTTPException(
            status_code=500,
            detail="Failed to save sensor readings",
        ) from error


@app.get("/api/sensors/history")
def get_sensor_history(limit: int = 20):
    database = get_database()
    limit = max(1, min(limit, 100))

    try:
        records = list(
            database["sensor_readings"]
            .find({}, {"_id": 0})
            .sort("timestamp", -1)
            .limit(limit)
        )

        for record in records:
            if isinstance(record.get("timestamp"), datetime):
                record["timestamp"] = record["timestamp"].isoformat()

        return {
            "count": len(records),
            "readings": records,
        }
    except PyMongoError as error:
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve sensor history",
        ) from error
class HazardInput(BaseModel):
    temperature: float
    humidity: float
    water_level: float
    rain_detected: bool
    soil_moisture: float
    vibration: float



@app.post("/api/hazards/assessment")
def assess_hazards(data: HazardInput):
    risks = []
    reasons = []

    # Prototype thresholds only; not official warning limits.
    if data.water_level >= 15:
        risks.append(3)
        reasons.append(
            "Water level is above the prototype threshold."
        )
    elif data.water_level >= 10:
        risks.append(2)
        reasons.append(
            "Water level is approaching the prototype threshold."
        )

    if data.rain_detected:
        risks.append(2)
        reasons.append(
            "Rain sensor indicates wet conditions."
        )

    if data.soil_moisture < 20:
        risks.append(2)
        reasons.append(
            "Soil moisture is low; check the sensor and site conditions."
        )

    if data.vibration >= 0.5:
        risks.append(3)
        reasons.append(
            "Vibration exceeds the prototype threshold."
        )
    elif data.vibration >= 0.2:
        risks.append(2)
        reasons.append(
            "Vibration is above the normal prototype range."
        )

    if data.temperature >= 40:
        risks.append(2)
        reasons.append(
            "Temperature is high under the prototype rules."
        )

    risk_score = max(risks, default=1)

    levels = {
        1: "Low",
        2: "Moderate",
        3: "High",
    }

    if not reasons:
        reasons.append(
            "No configured prototype threshold was crossed."
        )

    result = {
        "risk_level": levels[risk_score],
        "risk_score": risk_score,
        "reasons": reasons,
        "mode": "prototype_rules",
        "warning": (
            "Prototype assessment only. Not an official disaster "
            "warning or earthquake/tsunami prediction."
        ),
        "sensor_readings": data.model_dump(),
    }

    # Save the assessment in MongoDB.
    try:
        assessment_record = {
            **result,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

        db["hazard_assessments"].insert_one(assessment_record)

        result["saved_to_database"] = True

    except Exception as error:
        print(f"Failed to save hazard assessment: {error}")
        result["saved_to_database"] = False

    return result
@app.get("/api/hazards/history")
def get_hazard_history(limit: int = 20):
    database = get_database()
    limit = max(1, min(limit, 100))

    records = list(
        database["hazard_assessments"]
        .find({})
        .sort("_id", -1)
        .limit(limit)
    )

    history = []

    for record in records:
        record["_id"] = str(record["_id"])
        history.append(record)

    return {
        "count": len(history),
        "assessments": history,
    }