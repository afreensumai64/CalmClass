from pydantic import BaseModel, Field
from typing import List, Optional
from bson import ObjectId
from user import PyObjectId

class CognitiveComfortSurvey(BaseModel):
    """
    Represents a user's cognitive comfort survey responses.
    """
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId
    responses: dict # Dictionary of question_id: answer
    submission_date: str # ISO format string

    class Config:
        json_encoders = {ObjectId: str}
        arbitrary_types_allowed = True
        schema_extra = {
            "example": {
                "user_id": "60c72b2f9b1d4b001c8e4a1a",
                "responses": {
                    "q1_sensory_sensitivity": "high",
                    "q2_attention_span": "medium",
                    "q3_preferred_learning_style": ["visual", "auditory"]
                },
                "submission_date": "2025-10-22T10:30:00Z"
            }
        }
