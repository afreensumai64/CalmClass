from fastapi import APIRouter, Depends, HTTPException, status
from typing import List, Annotated, Optional
from pymongo.database import Database
from bson import ObjectId
from database import get_database
from models.lesson import Lesson, LessonProgress
from models.user import UserInDB, PyObjectId
from .auth import get_current_active_user
from datetime import datetime

router = APIRouter()

@router.post("/", response_model=Lesson, status_code=status.HTTP_201_CREATED)
async def create_lesson(
    lesson: Lesson,
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)] # Requires authentication
):
    """
    Creates a new lesson. (Admin/Educator functionality, for now accessible by any logged-in user)
    """
    lesson.created_at = datetime.utcnow().isoformat()
    lesson.updated_at = datetime.utcnow().isoformat()
    
    result = await db["lessons"].insert_one(lesson.dict(by_alias=True, exclude={"id"}))
    lesson.id = result.inserted_id
    return lesson

@router.get("/", response_model=List[Lesson])
async def get_all_lessons(
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)]
):
    """
    Retrieves all available lessons.
    """
    lessons = []
    async for lesson_data in db["lessons"].find():
        lessons.append(Lesson(**lesson_data))
    return lessons

@router.get("/{lesson_id}", response_model=Lesson)
async def get_single_lesson(
    lesson_id: str,
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)]
):
    """
    Retrieves a single lesson by its ID.
    """
    if not ObjectId.is_valid(lesson_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid Lesson ID")
    
    lesson_data = await db["lessons"].find_one({"_id": ObjectId(lesson_id)})
    if lesson_data:
        return Lesson(**lesson_data)
    raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Lesson not found")

@router.post("/{lesson_id}/progress", response_model=LessonProgress)
async def update_lesson_progress(
    lesson_id: str,
    progress_data: LessonProgress,
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)]
):
    """
    Updates a user's progress for a specific lesson.
    """
    if not ObjectId.is_valid(lesson_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid Lesson ID")
    
    # Ensure the progress data belongs to the current user and lesson
    if progress_data.user_id != current_user.id or progress_data.lesson_id != ObjectId(lesson_id):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not authorized to update this progress")

    progress_data.last_accessed = datetime.utcnow().isoformat()

    # Find and update or insert new progress
    existing_progress = await db["lesson_progress"].find_one(
        {"user_id": current_user.id, "lesson_id": ObjectId(lesson_id)}
    )

    if existing_progress:
        update_result = await db["lesson_progress"].update_one(
            {"_id": existing_progress["_id"]},
            {"$set": progress_data.dict(by_alias=True, exclude={"id"})}
        )
        if update_result.modified_count == 0:
            raise HTTPException(status_code=status.HTTP_304_NOT_MODIFIED, detail="Progress not modified")
        updated_progress = await db["lesson_progress"].find_one({"_id": existing_progress["_id"]})
        return LessonProgress(**updated_progress)
    else:
        # Create new progress entry
        progress_data.user_id = current_user.id
        progress_data.lesson_id = ObjectId(lesson_id)
        result = await db["lesson_progress"].insert_one(progress_data.dict(by_alias=True, exclude={"id"}))
        progress_data.id = result.inserted_id
        return progress_data

@router.get("/{lesson_id}/progress", response_model=Optional[LessonProgress])
async def get_lesson_progress(
    lesson_id: str,
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)]
):
    """
    Retrieves a user's progress for a specific lesson.
    """
    if not ObjectId.is_valid(lesson_id):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid Lesson ID")
    
    progress_data = await db["lesson_progress"].find_one(
        {"user_id": current_user.id, "lesson_id": ObjectId(lesson_id)}
    )
    if progress_data:
        return LessonProgress(**progress_data)
    return None
