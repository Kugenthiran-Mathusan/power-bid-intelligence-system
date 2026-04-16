import asyncio
import logging

from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger

from app.db.mongo import get_database
from app.services.scheduler.full_scan_pipeline import run_full_pipeline

scheduler = AsyncIOScheduler()
logger = logging.getLogger(__name__)


async def configure_scheduler():
    try:
        db = get_database()
        settings_doc = await asyncio.wait_for(db.settings.find_one(), timeout=10)
    except Exception as exc:
        logger.warning("Using default scheduler settings: %s", exc)
        settings_doc = None

    scan_frequency_hours = 6
    if settings_doc:
        scan_frequency_hours = settings_doc.get("scan_frequency_hours", 6)

    if scheduler.get_job("full_pipeline_scan"):
        scheduler.remove_job("full_pipeline_scan")

    scheduler.add_job(
        run_full_pipeline,
        trigger=IntervalTrigger(hours=scan_frequency_hours),
        kwargs={"keyword": "energy", "limit": 10},
        id="full_pipeline_scan",
        replace_existing=True,
    )


def start_scheduler():
    if scheduler.running:
        return

    loop = asyncio.get_event_loop()
    loop.create_task(configure_scheduler())
    scheduler.start()


def shutdown_scheduler():
    if scheduler.running:
        scheduler.shutdown()
