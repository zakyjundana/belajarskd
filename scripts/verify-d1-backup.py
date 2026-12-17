"""Restore a decrypted D1 export into a disposable SQLite database without logging data."""
from pathlib import Path
import json
import sqlite3
import sys


def verify(folder, stage):
    names = {"preview": "belajar-skd-payments", "production": "belajar-skd-production"}
    info = json.loads((folder / "bookmark.json").read_text())
    if info.get("name") != names[stage] or not info.get("bookmark"):
        raise ValueError("Unexpected backup target or missing bookmark")
    with sqlite3.connect(":memory:") as db:
        db.execute("PRAGMA trusted_schema = OFF")
        db.set_authorizer(lambda action, *_: sqlite3.SQLITE_DENY if action in
                          (sqlite3.SQLITE_ATTACH, sqlite3.SQLITE_DETACH) else sqlite3.SQLITE_OK)
        db.executescript((folder / "backup.sql").read_text(encoding="utf-8"))
        if db.execute("PRAGMA integrity_check").fetchall() != [("ok",)]:
            raise ValueError("Integrity check failed")
        if db.execute("PRAGMA foreign_key_check").fetchone():
            raise ValueError("Foreign key check failed")
        tables = {row[0] for row in db.execute("SELECT name FROM sqlite_schema WHERE type='table'")}
        required = {"users", "auth_sessions", "auth_tokens", "user_learning_progress",
                    "plans", "payments", "subscriptions", "payment_events", "auth_rate_limits", "incident_events"}
        if not required.issubset(tables):
            raise ValueError("Missing application tables")
        if not db.execute("SELECT 1 FROM plans WHERE code='donation_once'").fetchone():
            raise ValueError("Missing seed data")


if __name__ == "__main__":
    try:
        verify(Path(sys.argv[1]), sys.argv[2])
    except Exception:
        sys.exit("Restore verification failed. Review privately before proceeding.")
    print("Restored snapshot in memory. Target, integrity, references and application tables verified.")
