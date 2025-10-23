from pydantic import BaseModel, Field
from typing import Optional
from bson import ObjectId
from user import PyObjectId

class UserSettings(BaseModel):
    """
    Represents a user's personalized settings for the platform.
    """
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId
    font_type: str = "sans" # "sans" (Nunito Sans) or "dyslexic" (OpenDyslexic)
    color_palette: str = "default" # "default" or "high-contrast"
    animation_mode: str = "full" # "full" or "reduced"
    notification_style: str = "subtle" # "subtle" or "standard"
    pace_auto_adjust: bool = True
    emotion_tracking: bool = True

    class Config:
        json_encoders = {ObjectId: str}
        arbitrary_types_allowed = True
        schema_extra = {
            "example": {
                "user_id": "60c72b2f9b1d4b001c8e4a1a",
                "font_type": "dyslexic",
                "color_palette": "high-contrast",
                "animation_mode": "reduced",
                "notification_style": "standard",
                "pace_auto_adjust": False,
                "emotion_tracking": True
            }
        }
