import json
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path


class BackupTest(unittest.TestCase):
    def test_restore(self):
        with tempfile.TemporaryDirectory() as tmp, sqlite3.connect(":memory:") as db:
            folder = Path(tmp)
            for file in sorted(Path("migrations").glob("*.sql")):
                db.executescript(file.read_text())
            (folder / "bookmark.json").write_text(json.dumps({"name": "belajar-skd-payments", "bookmark": "test"}))
            sql = folder / "backup.sql"
            sql.write_text("\n".join(db.iterdump()))
            cmd = [sys.executable, "scripts/verify-d1-backup.py", tmp]
            self.assertEqual(subprocess.run(cmd + ["preview"], capture_output=True).returncode, 0)
            self.assertNotEqual(subprocess.run(cmd + ["production"], capture_output=True).returncode, 0)
            sql.write_text("CREATE TABLE incomplete (id int);")
            self.assertNotEqual(subprocess.run(cmd + ["preview"], capture_output=True).returncode, 0)
            sql.write_text("INVALID sensitive_fixture")
            result = subprocess.run(cmd + ["preview"], capture_output=True)
            self.assertNotEqual(result.returncode, 0)
            self.assertNotIn(b"sensitive_fixture", result.stderr + result.stdout)
