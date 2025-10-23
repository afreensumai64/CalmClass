from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database import db_handler
from config import settings
from routes import auth, lessons, analytics, survey, settings as user_settings_routes # Renamed to avoid conflict
from passlib.context import CryptContext # Keep CryptContext import if used for default user creation

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Handles startup and shutdown events for the application.
    Connects to MongoDB on startup and disconnects on shutdown.
    """
    print("Starting up...")
    db_handler.connect()
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    db = db_handler.get_db()
    default_email = "afreensumai@gmail.com"
    default_password = "test_1234"
    default_name = "sumaiya" # Changed to 'name'
    if not await db["users"].find_one({"email": default_email}): # Added await
        await db["users"].insert_one({ # Added await
            "email": default_email,
            "name": default_name, # Changed to 'name'
            "hashed_password": pwd_context.hash(default_password),
        })
    yield
    print("Shutting down...")
    db_handler.disconnect()

app = FastAPI(
    title="CalmClass Backend API",
    description="Backend for Neurodiversity-Aware Learning Platform with AI and Adaptive Logic",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API routers
app.include_router(auth.router, prefix="/api/auth", tags=["Authentication"])
app.include_router(lessons.router, prefix="/api/lessons", tags=["Lessons"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics & AI"])
app.include_router(survey.router, prefix="/api/survey", tags=["Cognitive Comfort Survey"])
app.include_router(user_settings_routes.router, prefix="/api/settings", tags=["User Settings"])

@app.get("/")
async def read_root():
    return {"message": "Welcome to CalmClass Backend API"}

# Example of how to run this with uvicorn:
# uvicorn main:app --reload --host 0.0.0.0 --port 8000
