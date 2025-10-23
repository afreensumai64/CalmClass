from fastapi import APIRouter, Depends, HTTPException, status
from typing import Annotated, List
from pymongo.database import Database
from bson import ObjectId
from ..database import get_database
from ..models.survey import CognitiveComfortSurvey
from ..models.user import UserInDB, PyObjectId
from .auth import get_current_active_user
from datetime import datetime

router = APIRouter()

@router.post("/submit", response_model=CognitiveComfortSurvey, status_code=status.HTTP_201_CREATED)
async def submit_cognitive_comfort_survey(
    survey_data: CognitiveComfortSurvey,
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)]
):
    """
    Submits a new cognitive comfort survey for the current user.
    """
    survey_data.user_id = current_user.id
    survey_data.submission_date = datetime.utcnow().isoformat()

    # Check if a survey already exists for the user, update if so, otherwise insert
    existing_survey = await db["cognitive_comfort_surveys"].find_one(
        {"user_id": current_user.id}
    )

    if existing_survey:
        update_result = await db["cognitive_comfort_surveys"].update_one(
            {"_id": existing_survey["_id"]},
            {"$set": survey_data.dict(by_alias=True, exclude={"id"})}
        )
        if update_result.modified_count == 0:
            raise HTTPException(status_code=status.HTTP_304_NOT_MODIFIED, detail="Survey not modified")
        updated_survey = await db["cognitive_comfort_surveys"].find_one({"_id": existing_survey["_id"]})
        return CognitiveComfortSurvey(**updated_survey)
    else:
        result = await db["cognitive_comfort_surveys"].insert_one(survey_data.dict(by_alias=True, exclude={"id"}))
        survey_data.id = result.inserted_id
        return survey_data

@router.get("/", response_model=List[CognitiveComfortSurvey])
async def get_all_surveys(
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)]
):
    """
    Retrieves all cognitive comfort surveys for the current user.
    """
    surveys = []
    async for survey_data in db["cognitive_comfort_surveys"].find({"user_id": current_user.id}):
        surveys.append(CognitiveComfortSurvey(**survey_data))
    return surveys

@router.get("/latest", response_model=Optional[CognitiveComfortSurvey])
async def get_latest_survey(
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)]
):
    """
    Retrieves the latest cognitive comfort survey for the current user.
    """
    survey_data = await db["cognitive_comfort_surveys"].find_one(
        {"user_id": current_user.id},
        sort=[("submission_date", -1)] # Sort by submission_date descending
    )
    if survey_data:
        return CognitiveComfortSurvey(**survey_data)
    return None
