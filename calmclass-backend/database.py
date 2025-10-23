from pymongo import MongoClient
from config import settings

class Database:
    """
    Handles MongoDB connection and provides access to the database.
    """
    def __init__(self):
        self.client = None
        self.db = None

    def connect(self):
        """
        Establish connection to MongoDB.
        """
        try:
            self.client = MongoClient(settings.MONGODB_URL)
            self.db = self.client[settings.DATABASE_NAME]
            print("Successfully connected to MongoDB.")
        except Exception as e:
            print(f"Error connecting to MongoDB: {e}")
            raise

    def disconnect(self):
        """
        Close MongoDB connection.
        """
        if self.client:
            self.client.close()
            print("MongoDB connection closed.")

    def get_db(self):
        """
        Returns the database instance.
        """
        if not self.db:
            self.connect()
        return self.db

# Create a single database instance
db_handler = Database()

# Dependency to get database instance in FastAPI routes
def get_database():
    return db_handler.get_db()
