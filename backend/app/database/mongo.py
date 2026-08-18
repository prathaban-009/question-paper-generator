import motor.motor_asyncio
from app.core.config import Settings

client = motor.motor_asyncio.AsyncIOMotorClient(Settings.MONGODB_URL)

def get_database():
    """Return the default database defined in the MongoDB URI.
    If the URI does not specify a database, "mydatabase" is used.
    """
    return client.get_default_database()
