from pydantic import BaseModel, Field
from typing import List, Optional
from bson import ObjectId
from .user import PyObjectId

class LessonSection(BaseModel):
    """
    Represents a single section within a lesson.
    """
    title: str
    type: str # e.g., "text", "video", "quiz"
    content: str # Text content, video URL, or quiz data
    duration: int # Estimated duration in minutes

class Lesson(BaseModel):
    """
    Represents a learning lesson.
    """
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    title: str
    description: str
    sections: List[LessonSection]
    difficulty: str # e.g., "beginner", "intermediate", "advanced"
    tags: List[str] = []
    created_at: Optional[str] = None # ISO format string
    updated_at: Optional[str] = None # ISO format string

    class Config:
        json_encoders = {ObjectId: str}
        arbitrary_types_allowed = True
        json_schema_extra = {
            "example": {
                "title": "Introduction to Python",
                "description": "Learn the basics of Python programming.",
                "sections": [
                    {
                        "title": "Variables and Data Types",
                        "type": "text",
                        "content": "Python supports various data types like integers, floats, strings, and booleans.",
                        "duration": 10
                    },
                    {
                        "title": "Control Flow",
                        "type": "video",
                        "content": "https://example.com/python_control_flow.mp4",
                        "duration": 15
                    }
                ],
                "difficulty": "beginner",
                "tags": ["python", "programming"]
            }
        }

class LessonProgress(BaseModel):
    """
    Represents a user's progress in a specific lesson.
    """
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId
    lesson_id: PyObjectId
    completed_sections: List[int] = [] # List of completed section indices
    is_completed: bool = False
    time_spent_minutes: int = 0
    last_accessed: Optional[str] = None # ISO format string

    class Config:
        json_encoders = {ObjectId: str}
        arbitrary_types_allowed = True
        json_schema_extra = {
            "example": {
                "user_id": "60c72b2f9b1d4b001c8e4a1a",
                "lesson_id": "60c72b2f9b1d4b001c8e4a1b",
                "completed_sections": [0, 1],
                "is_completed": False,
                "time_spent_minutes": 25,
                "last_accessed": "2025-10-22T10:00:00Z"
            }
        }
