from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from typing import List, Annotated, Optional
from pymongo.database import Database
from bson import ObjectId
from database import get_database
from models.session import Session, EmotionData, FocusData
from models.user import UserInDB, PyObjectId
from ai.emotion_detector import emotion_detector
from ai.focus_tracker import focus_tracker
from auth import get_current_active_user
from datetime import datetime, timedelta
import cv2
import numpy as np
import io

router = APIRouter()

@router.post("/emotion", status_code=status.HTTP_201_CREATED)
async def submit_emotion_data(
    emotion_data: EmotionData,
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)]
):
    """
    Submits emotion data for the current user's active session.
    """
    # Find the most recent active session for the user
    active_session = await db["sessions"].find_one(
        {"user_id": current_user.id, "end_time": None}
    )

    if not active_session:
        # If no active session, create one (e.g., when user starts a lesson)
        new_session = Session(
            user_id=current_user.id,
            start_time=datetime.utcnow().isoformat(),
            emotion_log=[emotion_data]
        )
        result = await db["sessions"].insert_one(new_session.dict(by_alias=True, exclude={"id"}))
        new_session.id = result.inserted_id
        return {"message": "Emotion data logged in new session", "session_id": str(new_session.id)}
    else:
        # Append emotion data to existing session
        update_result = await db["sessions"].update_one(
            {"_id": active_session["_id"]},
            {"$push": {"emotion_log": emotion_data.dict()}}
        )
        if update_result.modified_count == 0:
            raise HTTPException(status_code=status.HTTP_304_NOT_MODIFIED, detail="Emotion data not added")
        return {"message": "Emotion data logged in existing session", "session_id": str(active_session["_id"])}

@router.post("/focus", status_code=status.HTTP_201_CREATED)
async def submit_focus_data(
    focus_data: FocusData,
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)]
):
    """
    Submits focus tracking data for the current user's active session.
    """
    # Find the most recent active session for the user
    active_session = await db["sessions"].find_one(
        {"user_id": current_user.id, "end_time": None}
    )

    if not active_session:
        # If no active session, create one
        new_session = Session(
            user_id=current_user.id,
            start_time=datetime.utcnow().isoformat(),
            focus_log=[focus_data]
        )
        result = await db["sessions"].insert_one(new_session.dict(by_alias=True, exclude={"id"}))
        new_session.id = result.inserted_id
        return {"message": "Focus data logged in new session", "session_id": str(new_session.id)}
    else:
        # Append focus data to existing session
        update_result = await db["sessions"].update_one(
            {"_id": active_session["_id"]},
            {"$push": {"focus_log": focus_data.dict()}}
        )
        if update_result.modified_count == 0:
            raise HTTPException(status_code=status.HTTP_304_NOT_MODIFIED, detail="Focus data not added")
        return {"message": "Focus data logged in existing session", "session_id": str(active_session["_id"])}

@router.post("/upload-frame")
async def upload_webcam_frame(
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)],
    frame: UploadFile = File(...),
):
    """
    Uploads a webcam frame for real-time emotion and focus detection.
    Returns detected emotion and focus level.
    """
    contents = await frame.read()
    nparr = np.frombuffer(contents, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

    if img is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Could not decode image")

    # Perform emotion and focus detection using AI stubs
    detected_emotion = emotion_detector.detect_emotion(img)
    detected_focus = focus_tracker.track_focus(img)

    # Log to session (optional, can be done in separate background task)
    timestamp = datetime.utcnow().isoformat()
    await submit_emotion_data(EmotionData(emotion=detected_emotion, timestamp=timestamp), db, current_user)
    await submit_focus_data(FocusData(level=detected_focus, timestamp=timestamp), db, current_user)

    return {"emotion": detected_emotion, "focus": detected_focus}

@router.get("/report")
async def get_analytics_report(
    db: Annotated[Database, Depends(get_database)],
    current_user: Annotated[UserInDB, Depends(get_current_active_user)],
    range: Optional[str] = "weekly", # "daily", "weekly", "monthly"
):
    """
    Generates an analytics report for the user based on session data.
    """
    end_date = datetime.utcnow()
    if range == "daily":
        start_date = end_date - timedelta(days=1)
    elif range == "monthly":
        start_date = end_date - timedelta(days=30)
    else: # Default to weekly
        start_date = end_date - timedelta(days=7)

    start_date_iso = start_date.isoformat()

    # Aggregate data from sessions
    pipeline = [
        {"$match": {
            "user_id": current_user.id,
            "start_time": {"$gte": start_date_iso}
        }},
        {"$unwind": "$emotion_log"},
        {"$group": {
            "_id": "$emotion_log.emotion",
            "count": {"$sum": 1}
        }}
    ]
    
    emotion_counts = {}
    async for doc in db["sessions"].aggregate(pipeline):
        emotion_counts[doc["_id"]] = doc["count"]

    total_emotions = sum(emotion_counts.values())
    emotion_percentages = {
        emotion: (count / total_emotions) * 100
        for emotion, count in emotion_counts.items()
    } if total_emotions > 0 else {"happy": 0, "neutral": 0, "sad": 0}

    # Simulate focus vs time data for the chart
    # In a real app, this would be aggregated from focus_log
    labels = []
    data = []
    if range == "weekly":
        labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        data = [75, 80, 70, 85, 90, 88, 92] # Sample data
    elif range == "monthly":
        labels = [f"Week {i+1}" for i in range(4)]
        data = [78, 82, 79, 85] # Sample data
    elif range == "daily":
        labels = [f"{i}:00" for i in range(24)]
        data = [np.random.randint(60, 95) for _ in range(24)] # Sample data

    # Determine dominant emotion
    dominant_emotion = max(emotion_percentages, key=emotion_percentages.get) if emotion_percentages else "neutral"

    # Simulate insights
    insights = [
        f"Your average focus level is {np.mean(data):.0f}% over the {range} period.",
        f"You tend to be most {dominant_emotion} during your learning sessions.",
        "Consider reviewing content during periods of lower focus."
    ]

    return {
        "focusVsTime": {
            "labels": labels,
            "data": data
        },
        "emotionPatterns": {
            "labels": list(emotion_percentages.keys()),
            "data": list(emotion_percentages.values())
        },
        "insights": insights,
        "summary": {
            "avgFocus": f"{np.mean(data):.0f}%",
            "peakTime": "Saturday, 10 AM" if range == "weekly" else "Morning", # Placeholder
            "dominantEmotion": dominant_emotion.capitalize(),
        },
        "currentEmotion": dominant_emotion, # Placeholder for current emotion
        "currentFocus": "high" # Placeholder for current focus
    }
