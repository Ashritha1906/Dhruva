from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, EmailStr
from typing import Optional
from services.auth_service import auth_manager

router = APIRouter(prefix="/auth", tags=["auth"])

class UserAuthRequest(BaseModel):
    identifier: str # Email or Phone
    password: str
    auth_type: str = "email"

@router.post("/register")
async def register(request: UserAuthRequest):
    try:
        user = auth_manager.create_user(request.identifier, request.password, request.auth_type)
        return {"success": True, "user": user, "message": "User registered successfully"}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/login")
async def login(request: UserAuthRequest):
    user = auth_manager.authenticate_user(request.identifier, request.password)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid identifier or password")
    
    return {
        "success": True, 
        "user": user, 
        "token": "simulated_jwt_token_" + user["user_id"][:8], # Simple simulation
        "message": "Login successful"
    }
