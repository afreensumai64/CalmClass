from pydantic import BaseModel, Field
from typing import Optional, List
from bson import ObjectId
from .user import PyObjectId

class EmotionData(BaseModel):
    """
    Represents a single emotion detection data point.
    """
    emotion: str # e.g., "happy", "sad", "neutral"
    timestamp: str # ISO format string

class FocusData(BaseModel):
    """
    Represents a single focus tracking data point.
    """
    level: str # e.g., "high", "medium", "low"
    timestamp: str # ISO format string

class Session(BaseModel):
    """
    Represents a user's learning session, tracking emotion and focus.
    """
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId
    lesson_id: Optional[PyObjectId] = None
    start_time: str # ISO format string
    end_time: Optional[str] = None # ISO format string
    duration_minutes: int = 0
    emotion_log: List[EmotionData] = []
    focus_log: List[FocusData] = []
    adaptive_changes: List[dict] = [] # Log of UI/content adjustments

    class Config:
        json_encoders = {ObjectId: str}
        arbitrary_types_allowed = True
        schema_extra = {
            "example": {
                "user_id": "60c72b2f9b1d4b001c8e4a1a",
                "lesson_id": "60c72b2f9b1d4b001c8e4a1b",
                "start_time": "2025-10-22T09:00:00Z",
                "end_time": "2025-10-22T10:00:00Z",
                "duration_minutes": 60,
                "emotion_log": [
                    {"emotion": "neutral", "timestamp": "2025-10-22T09:05:00Z"},
                    {"emotion": "happy", "timestamp": "2025-10-22T09:30:00Z"}
                ],
                "focus_log": [
                    {"level": "high", "timestamp": "2025-10-22T09:10:00Z"},
                    {"level": "medium", "timestamp": "2025-10-22T09:40:00Z"}
                ],
                "adaptive_changes": [
                    {"type": "font_size", "value": "large", "timestamp": "2025-10-22T09:15:00Z"}
                ]
            }
        }
