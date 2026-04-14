from fastapi import APIRouter
from app.db.mongo import get_database

router = APIRouter()


@router.get("/db-test")
async def db_test():
    try:
        db = get_database()
        result = await db.command("ping")
        return {
            "status": "ok",
            "message": "MongoDB connection successful",
            "mongo_response": result
        }
    except Exception as e:
        return {
            "status": "error",
            "message": "MongoDB connection failed",
            "error": str(e)
        }