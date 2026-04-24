import os
import json
import uuid
from passlib.context import CryptContext
from typing import Optional, Dict

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class AuthService:
    USER_DATA_PATH = os.path.join(os.path.dirname(__file__), "../data/users.json")

    @staticmethod
    def hash_password(password: str) -> str:
        return pwd_context.hash(password)

    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        return pwd_context.verify(plain_password, hashed_password)

    @classmethod
    def load_users(cls) -> list:
        if not os.path.exists(cls.USER_DATA_PATH):
            return []
        with open(cls.USER_DATA_PATH, "r") as f:
            try:
                data = json.load(f)
                return data.get("users", [])
            except json.JSONDecodeError:
                return []

    @classmethod
    def save_users(cls, users: list):
        with open(cls.USER_DATA_PATH, "w") as f:
            json.dump({"users": users}, f, indent=2)

    @classmethod
    def create_user(cls, identifier: str, password: str, auth_type: str = "email") -> Dict:
        users = cls.load_users()
        
        # Check if already exists
        if any(u.get("identifier") == identifier for u in users):
            raise ValueError("User already exists")

        new_user = {
            "user_id": str(uuid.uuid4()),
            "identifier": identifier,
            "password_hash": cls.hash_password(password),
            "auth_type": auth_type,
            "created_at": str(uuid.uuid1()) # Using uuid1 for a time-based ID simulation
        }
        
        users.append(new_user)
        cls.save_users(users)
        
        return {
            "user_id": new_user["user_id"],
            "identifier": new_user["identifier"],
            "auth_type": new_user["auth_type"]
        }

    @classmethod
    def authenticate_user(cls, identifier: str, password: str) -> Optional[Dict]:
        users = cls.load_users()
        user = next((u for u in users if u.get("identifier") == identifier), None)
        
        if not user:
            return None
            
        if cls.verify_password(password, user["password_hash"]):
            return {
                "user_id": user["user_id"],
                "identifier": user["identifier"],
                "auth_type": user.get("auth_type", "email")
            }
        
        return None

# Singleton
auth_manager = AuthService()
