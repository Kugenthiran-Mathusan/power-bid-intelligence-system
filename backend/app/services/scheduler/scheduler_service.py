from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger

from app.services.scheduler.full_scan_pipeline import run_full_pipeline

scheduler = AsyncIOScheduler()


def start_scheduler():
    if scheduler.running:
        return

    scheduler.add_job(
        run_full_pipeline,
        trigger=IntervalTrigger(hours=6),
        kwargs={"keyword": "energy", "limit": 10},
        id="full_pipeline_scan",
        replace_existing=True,
    )
    scheduler.start()


def shutdown_scheduler():
    if scheduler.running:
        scheduler.shutdown()