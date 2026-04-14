def scan_log_helper(scan_log: dict) -> dict:
    return {
        "id": str(scan_log["_id"]),
        "source_name": scan_log.get("source_name"),
        "scan_status": scan_log.get("scan_status"),
        "items_fetched": scan_log.get("items_fetched", 0),
        "items_saved": scan_log.get("items_saved", 0),
        "items_updated": scan_log.get("items_updated", 0),
        "error_message": scan_log.get("error_message"),
        "started_at": scan_log.get("started_at"),
        "finished_at": scan_log.get("finished_at"),
    }