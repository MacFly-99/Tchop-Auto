import logging
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.cron import CronTrigger

from app.core.database import SessionLocal
from app.services.purge import run_purge

logger = logging.getLogger(__name__)

_scheduler: BackgroundScheduler | None = None


def _scheduled_purge() -> None:
    """Job appelé chaque nuit à 03:00 Europe/Paris."""
    db = SessionLocal()
    try:
        run_purge(db, triggered_by="scheduler")
    except Exception as e:
        logger.exception("Scheduled purge failed: %s", e)
    finally:
        db.close()


def start_scheduler() -> BackgroundScheduler:
    global _scheduler
    if _scheduler is not None:
        return _scheduler

    _scheduler = BackgroundScheduler(timezone="Europe/Paris")
    _scheduler.add_job(
        _scheduled_purge,
        trigger=CronTrigger(hour=3, minute=0, timezone="Europe/Paris"),
        id="nightly_purge",
        name="Purge nightly des données soft-deleted",
        replace_existing=True,
    )
    _scheduler.start()
    logger.info("Scheduler started (nightly purge at 03:00 Europe/Paris)")
    return _scheduler


def shutdown_scheduler() -> None:
    global _scheduler
    if _scheduler is not None:
        _scheduler.shutdown(wait=False)
        _scheduler = None
        logger.info("Scheduler stopped")