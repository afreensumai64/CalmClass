from fastapi import APIRouter, Depends, HTTPException, status
from typing import Annotated, Optional
from pymongo.database import Database
from bson import ObjectId
from database import get_database
from models.settings import UserSettings
from models.user import UserInDB, PyObjectId
from auth import get_current_active_user

router = APIRouter()

@router.get("/", response_model=UserSettings)
async def get_user_settings(
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)]
):
    """
    Retrieves the current user's settings. If no settings exist, returns default settings.
    """
    settings_data = await db["user_settings"].find_one({"user_id": current_user.id})
    if settings_data:
        return UserSettings(**settings_data)
    
    # Return default settings if none found
    return UserSettings(user_id=current_user.id)

@router.put("/", response_model=UserSettings)
async def update_user_settings(
    settings_update: UserSettings,
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)]
):
    """
    Updates the current user's settings.
    """
    # Ensure the settings update belongs to the current user
    if settings_update.user_id != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update these settings")

    # Find and update or insert new settings
    existing_settings = await db["user_settings"].find_one(
        {"user_id": current_user.id}
    )

    if existing_settings:
        update_result = await db["user_settings"].update_one(
            {"_id": existing_settings["_id"]},
            {"$set": settings_update.dict(by_alias=True, exclude={"id"})}
        )
        if update_result.modified_count == 0:
            raise HTTPException(status_code=status.HTTP_304_NOT_MODIFIED, detail="Settings not modified")
        updated_settings = await db["user_settings"].find_one({"_id": existing_settings["_id"]})
        return UserSettings(**updated_settings)
    else:
        # Create new settings entry
        result = await db["user_settings"].insert_one(settings_update.dict(by_alias=True, exclude={"id"}))
        settings_update.id = result.inserted_id
        return settings_update
