
import os
from getpass import getpass

from dotenv import load_dotenv
from pymongo import MongoClient
from pymongo.errors import PyMongoError
from pwdlib import PasswordHash

load_dotenv()

email = input("Administrator email: ").strip().lower()
password = getpass("Create administrator password: ")
confirm_password = getpass("Confirm password: ")

if not email or "@" not in email:
    raise SystemExit("Please enter a valid email address.")

if len(password) < 12:
    raise SystemExit("Use a password with at least 12 characters.")

if password != confirm_password:
    raise SystemExit("Passwords do not match.")

uri = os.getenv("MONGODB_URI")
database_name = os.getenv("MONGODB_DATABASE", "vyom_db")

if not uri:
    raise SystemExit("MONGODB_URI is missing from .env")

client = None

try:
    client = MongoClient(uri, serverSelectionTimeoutMS=10000)
    client.admin.command("ping")
    database = client[database_name]

    email_taken = database["admins"].find_one({"email": email})
    if email_taken:
        raise SystemExit("An administrator with this email already exists.")

    password_hash = PasswordHash.recommended().hash(password)

    database["admins"].insert_one({
        "email": email,
        "password_hash": password_hash,
        "role": "administrator",
    })

    print("Administrator account created successfully.")

except PyMongoError as error:
    raise SystemExit(f"MongoDB operation failed: {error}") from error

finally:
    if client:
        client.close()
