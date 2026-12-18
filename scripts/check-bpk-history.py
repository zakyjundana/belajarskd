"""Check the reviewed BPK 2024 PDF against the aggregate-only catalog."""
import hashlib
import json
from pathlib import Path
import sys

import pymupdf

pdf = Path(sys.argv[1])
if hashlib.sha256(pdf.read_bytes()).hexdigest() != "547d330259350bfb1cc7b4ba0294fac5de06464986ec4a445e911ca7fe5c6c71":
    raise ValueError("Different PDF revision. Review layout, groups and status codes first.")

doc = pymupdf.open(pdf)
starts = [i for i, page in enumerate(doc) if "REKAP HASIL" in page.get_text()] + [len(doc)]
catalog = json.loads(Path("data/formasi.json").read_text())
checked = 0
for row in catalog["rows"]:
    h = row.get("history")
    if not h:
        continue
    start = h["page"] - 1
    end = starts[starts.index(start) + 1]
    summary = doc[start].get_text()
    region = row["area"].replace("dan Nusa Tenggara", "NTB, NTT")
    if not all(key in summary for key in [region, row["role"].upper(), row["kind"].upper()]):
        raise ValueError(row["id"])
    education = h.get("education", row["education"])
    if not all(subject.strip().upper() in summary for subject in education.split("/")):
        raise ValueError(education)
    counts = [int(w[4]) for w in sorted(doc[start].get_text("words"))
              if w[4].isdigit() and 380 < w[1] < 390]
    scores, graduates = [], []
    for i in range(start + 1, end):
        words = doc[i].get_text("words")
        # On this PDF revision the P/L status sits 46 points below its raw SKD score.
        for x, y, _, _, value, *_ in words:
            if 350 < x < 360 and value.isdigit() and len(value) == 3:
                scores.append(int(value))
                if any(w[4] == "P/L" and abs(w[1] - y - 46) < 3 for w in words):
                    graduates.append(int(value))
    if len(scores) != counts[0] or len(graduates) != counts[-1]:
        raise ValueError("Summary mismatch on page " + str(start + 1))
    expected = dict(participants=len(scores), lowSKB=min(scores), n=len(graduates),
                    min=min(graduates), max=max(graduates), avg=round(sum(graduates)/len(graduates), 1))
    if any(h[k] != v for k, v in expected.items()):
        raise ValueError("Aggregate mismatch for " + row["id"])
    checked += 1
print(f"Verified {checked} BPK historical groups")
