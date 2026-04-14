from datetime import datetime, timezone


def calculate_urgency(submission_deadline):
    if not submission_deadline:
        return "safe"

    now = datetime.now(timezone.utc)

    if submission_deadline.tzinfo is None:
        submission_deadline = submission_deadline.replace(tzinfo=timezone.utc)

    diff = submission_deadline - now
    days_left = diff.total_seconds() / (60 * 60 * 24)

    if days_left < 0:
        return "expired"
    elif days_left <= 3:
        return "urgent"
    elif days_left <= 14:
        return "upcoming"
    return "safe"