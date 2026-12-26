import os
from getpass import getpass

from dotenv import load_dotenv
from pymongo import MongoClient
from pwdlib import PasswordHash

load_dotenv()

email = input("Administrator email: ").strip().lower()
password = getpass("Enter NEW password: ")
confirm = getpass("Confirm NEW password: ")

if len(password) < 12:
    raise SystemExit("Password must be at least 12 characters.")

if password != confirm:
    raise SystemExit("Passwords do not match.")

uri = os.getenv("MONGODB_URI")
db_name = os.getenv("MONGODB_DATABASE", "vyom_db")

if not uri:
    raise SystemExit("MONGODB_URI is missing from .env")

client = MongoClient(uri, serverSelectionTimeoutMS=10000)

try:
    client.admin.command("ping")
    db = client[db_name]

    result = db["admins"].update_one(
        {"email": email},
        {
            "$set": {
                "password_hash": PasswordHash.recommended().hash(password),
                "role": "administrator",
            }
        },
    )

    if result.matched_count == 0:
        raise SystemExit(
            "Administrator email not found. No password was changed."
        )

    print("Administrator password reset successfully.")

finally:
    client.close()