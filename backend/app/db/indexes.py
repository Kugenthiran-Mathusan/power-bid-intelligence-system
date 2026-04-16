from app.db.mongo import get_database
from pymongo.errors import OperationFailure


async def create_index_if_missing(collection, keys, **kwargs):
    try:
        await collection.create_index(keys, **kwargs)
    except OperationFailure as exc:
        if exc.code != 85:
            raise


async def create_indexes():
    db = get_database()

    await create_index_if_missing(
        db.opportunities,
        [("source", 1), ("external_id", 1)],
        unique=True,
        name="unique_source_external_id",
    )

    await create_index_if_missing(db.opportunities, [("final_score", -1)], name="final_score_idx")
    await create_index_if_missing(db.opportunities, [("status", 1)], name="status_idx")
    await create_index_if_missing(db.opportunities, [("match_label", 1)], name="match_label_idx")
    await create_index_if_missing(db.opportunities, [("urgency", 1)], name="urgency_idx")
    await create_index_if_missing(db.scan_logs, [("started_at", -1)], name="scan_started_at_idx")
