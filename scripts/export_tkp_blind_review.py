#!/usr/bin/env python3
"""Create blind TKP reviewer CSVs and a coordinator-only option map.

Usage:
  python3 scripts/export_tkp_blind_review.py \
    --input data/BelajarSKD_QuestionBank_v3_draft.json \
    --out-dir /secure/private/tkp-review-2026-12-15

The output directory must be private and must never be committed or shared
with reviewers as a whole. Send reviewer_a.csv and reviewer_b.csv separately;
keep coordinator_option_map.json restricted to the coordinator.
"""
from __future__ import annotations

import argparse
import csv
import json
import secrets
from pathlib import Path

FIELDS = [
    "blind_item_code", "domain_context", "case", "option_A", "score_A",
    "reason_A", "option_B", "score_B", "reason_B", "option_C", "score_C",
    "reason_C", "option_D", "score_D", "reason_D", "option_E", "score_E",
    "reason_E", "insufficient_context", "equivalent_options",
    "revision_needed", "reviewer_notes",
]


def load_tkp(path: Path) -> list[dict]:
    data = json.loads(path.read_text(encoding="utf-8"))
    items = [
        q
        for package in data.get("sets", [])
        for q in package.get("questions", [])
        if q.get("section") == "TKP"
    ]
    if not items:
        raise ValueError("No TKP questions found in canonical source.")
    for q in items:
        opts = q.get("options", [])
        if len(opts) != 5 or {o.get("key") for o in opts} != set("ABCDE"):
            raise ValueError(f"Invalid A-E option structure: {q.get('id', '<unknown>')}")
        if not q.get("question"):
            raise ValueError(f"Missing stem: {q.get('id', '<unknown>')}")
    return items


def build_reviewer_rows(items: list[dict], reviewer: str, mapping: dict) -> list[dict]:
    rows = []
    for q in items:
        blind_code = secrets.token_hex(5).upper()
        shuffled = list(q["options"])
        # Independent secure shuffle per reviewer/item.
        secrets.SystemRandom().shuffle(shuffled)
        letter_map = {}
        row = {key: "" for key in FIELDS}
        row["blind_item_code"] = blind_code
        row["domain_context"] = q.get("topic", "")
        row["case"] = q["question"]
        for idx, option in enumerate(shuffled):
            displayed_letter = "ABCDE"[idx]
            letter_map[displayed_letter] = option["key"]
            row[f"option_{displayed_letter}"] = option["text"]
        mapping.setdefault(q["id"], {})[reviewer] = {
            "blind_item_code": blind_code,
            "displayed_to_canonical_option": letter_map,
        }
        rows.append(row)
    return rows


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", type=Path, required=True)
    parser.add_argument("--out-dir", type=Path, required=True)
    args = parser.parse_args()

    items = load_tkp(args.input)
    args.out_dir.mkdir(parents=True, exist_ok=True)
    mapping: dict = {}
    reviewer_a = build_reviewer_rows(items, "reviewer_a", mapping)
    reviewer_b = build_reviewer_rows(items, "reviewer_b", mapping)

    for filename, rows in (
        ("reviewer_a.csv", reviewer_a),
        ("reviewer_b.csv", reviewer_b),
    ):
        with (args.out_dir / filename).open("w", newline="", encoding="utf-8-sig") as handle:
            writer = csv.DictWriter(handle, fieldnames=FIELDS)
            writer.writeheader()
            writer.writerows(rows)

    private_map = {
        "source": str(args.input),
        "total_tkp_items": len(items),
        "warning": "COORDINATOR ONLY. Never share with reviewers or commit to repository.",
        "items": mapping,
    }
    (args.out_dir / "coordinator_option_map.json").write_text(
        json.dumps(private_map, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"Exported {len(items)} TKP items for two independent blind reviewers.")
    print(f"Private outputs: {args.out_dir}")


if __name__ == "__main__":
    main()
