from motor.motor_asyncio import AsyncIOMotorClient
from app.core.config import settings

client: AsyncIOMotorClient | None = None


def get_mongo_client() -> AsyncIOMotorClient:
    global client

    if client is None:
        client = AsyncIOMotorClient(settings.mongodb_url)

    return client


def get_database():
    return get_mongo_client()[settings.mongodb_db_name]