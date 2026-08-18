import logging
from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

logger = logging.getLogger(__name__)

class DatabaseManager:
    client: AsyncIOMotorClient = None
    db_name: str = "mydatabase"

db_manager = DatabaseManager()

async def connect_to_mongo():
    logger.info(f"Connecting to MongoDB at {settings.MONGODB_URL}...")
    db_manager.client = AsyncIOMotorClient(settings.MONGODB_URL)
    
    # Extract DB name from URI or default to 'mydatabase'
    try:
        db_manager.db = db_manager.client.get_database()
        db_manager.db_name = db_manager.db.name
        db_manager.questions_collection = db_manager.db.get_collection("questions")
        db_manager.question_papers_collection = db_manager.db.get_collection("question_papers")
        db_manager.local_syllabus_collection = db_manager.db.get_collection("local_syllabus")
        logger.info(f"Connected to MongoDB database: {db_manager.db_name}")
    except Exception as e:
        logger.error(f"Could not connect to MongoDB: {e}")
        db_manager.db_name = "mydatabase"
        
    # Create indexes for question_papers collection
    collection = db_manager.question_papers_collection
    await collection.create_index("paper_id", unique=True)
    await collection.create_index("course_id")
    await collection.create_index("status")
    await collection.create_index("is_deleted")

async def close_mongo_connection():
    if db_manager.client:
        logger.info("Closing MongoDB connection...")
        db_manager.client.close()
        logger.info("MongoDB connection closed.")

def get_database():
    if db_manager.client is None:
        raise RuntimeError("Database connection has not been initialized.")
    return db_manager.client[db_manager.db_name]

def get_question_papers_collection():
    db = get_database()
    return db["question_papers"]

def get_local_syllabus_collection():
    db = get_database()
    return db["local_syllabus"]
