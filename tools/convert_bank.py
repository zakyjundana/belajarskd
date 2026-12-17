"""Convert the validated Belajar SKD v3 source bank into the website payload.

Usage:
  python3 tools/convert_bank.py data/BelajarSKD_QuestionBank_v3_draft.json data/bank.json

The source bank remains the canonical master. Unsupported visual/generator-only TIU
items are intentionally omitted from this text payload and are reported by topic.
"""
from __future__ import annotations

import argparse
import html
import json
import re
import sys
from collections import Counter
from pathlib import Path
from typing import Any

LETTERS = "ABCDE"
SUPPORTED_SECTIONS = {"TWK", "TIU", "TKP"}


class BankValidationError(ValueError):
    """Raised when the source bank cannot be converted safely."""


def require_text(value: Any, field: str, question_id: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise BankValidationError(f"{question_id}: {field} harus berupa teks non-kosong")
    return value


def encode_text(value: str) -> str:
    return html.escape(value).replace("\n", "<br>")


def classify_twk(topic: str) -> str:
    t = topic.casefold()
    groups = [
        ("bhs", ("bahasa",)),
        ("bel", ("bela negara", "ketahanan", "wawasan nusantara")),
        ("int", ("integritas", "antikorupsi", "akuntabilitas", "pemerintahan bersih",
                 "etika", "netralitas", "profesionalisme", "kolaborasi", "pelayanan",
                 "kebijakan", "lingkungan")),
        ("nas", ("nasionalisme", "anti-radikalisme", "keadilan", "demokrasi",
                 "hak berpendapat")),
    ]
    for key, words in groups:
        if any(word in t for word in words):
            return key
    return "kon"


def classify_tiu(topic: str) -> str | None:
    t = topic.casefold()
    if any(word in t for word in ("silogisme", "kondisional", "disjungtif")):
        return "sil"
    if "induktif" in t:
        return "ind"
    if "analitis" in t or "kecukupan" in t:
        return "ana"
    if "perbandingan" in t:
        return "kec"
    if any(word in t for word in ("persentase", "kecepatan", "interpretasi")):
        return "cer"
    if "deret angka" in t:
        return "der"
    if "analogi arah" in t:
        return "fan"
    if "rotasi arah" in t:
        return "fse"
    if "pertambahan jumlah" in t:
        return "fse"
    if "pola posisi" in t:
        return "fse"
    if "matriks simbol" in t:
        return "fma"
    if "figural" in t:
        return "fse"
    if "deret" in t:
        return "der"
    raise BankValidationError(f"Topik TIU belum dipetakan: {topic!r}")


def classify_tkp(topic: str) -> str:
    t = topic.casefold()
    groups = [
        ("rad", ("radikal", "radikalisme")),
        ("tik", ("teknologi", "informasi", "data", "digital")),
        ("sos", ("sosial", "empati", "inklusif", "perspektif", "keadilan")),
        ("jej", ("jejaring", "kerja sama", "lintas unit", "komunikasi", "negosiasi", "konflik")),
        ("pel", ("pelayanan", "antrean", "pengaduan", "masyarakat", "pengguna", "darurat")),
    ]
    for key, words in groups:
        # Match complete words/phrases so "pengguna" does not match "penggunaan".
        if any(re.search(r"\b" + re.escape(word) + r"\b", t) for word in words):
            return key
        if key == "tik" and re.search(r"\bai\b", t):
            return key
    return "pro"


def validate_question(question: Any, set_index: int, question_index: int) -> tuple[str, str, list[dict[str, str]]]:
    if not isinstance(question, dict):
        raise BankValidationError(f"sets[{set_index}].questions[{question_index}] harus berupa objek")
    raw_id = question.get("id")
    if not isinstance(raw_id, str) or not raw_id.strip():
        raise BankValidationError(f"sets[{set_index}].questions[{question_index}]: ID soal wajib berupa teks non-kosong")
    question_id = raw_id
    section = require_text(question.get("section"), "section", question_id)
    if section not in SUPPORTED_SECTIONS:
        raise BankValidationError(f"{question_id}: section tidak dikenal: {section!r}")
    topic = require_text(question.get("topic"), "topic", question_id)
    require_text(question.get("question"), "question", question_id)
    require_text(question.get("explanation"), "explanation", question_id)

    options = question.get("options")
    if not isinstance(options, list) or len(options) != 5:
        raise BankValidationError(f"{question_id}: harus memiliki tepat 5 opsi")
    by_key: dict[str, dict[str, str]] = {}
    for option in options:
        if not isinstance(option, dict):
            raise BankValidationError(f"{question_id}: setiap opsi harus berupa objek")
        key = option.get("key")
        if key not in LETTERS or key in by_key:
            raise BankValidationError(f"{question_id}: key opsi harus unik dan mencakup A-E")
        by_key[key] = {"key": key, "text": require_text(option.get("text"), f"option {key}", question_id)}
    if set(by_key) != set(LETTERS):
        raise BankValidationError(f"{question_id}: key opsi harus lengkap A-E")
    return question_id, section, [by_key[key] for key in LETTERS]


def extract_tkp_rationales(question: dict[str, Any], order: list[str]) -> dict[str, str] | None:
    explanation = question.get("explanation")
    scoring = question["scoring"]
    if not isinstance(explanation, str):
        return None
    pattern = re.compile(r"Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*", re.IGNORECASE)
    matches = list(pattern.finditer(explanation))
    if len(matches) != 5:
        return None
    rationales: dict[str, str] = {}
    for index, match in enumerate(matches):
        score = int(match.group(1))
        source_key = match.group(2).upper()
        if int(scoring[source_key]) != score:
            return None
        end = matches[index + 1].start() if index + 1 < len(matches) else len(explanation)
        rationale = explanation[match.end():end].strip(" ;\n\t")
        if not rationale:
            return None
        compact_key = LETTERS[order.index(source_key)]
        rationales[compact_key] = f"Skor {score} — {rationale}"
    return rationales if set(rationales) == set(LETTERS) else None


def remove_original_tkp_labels(explanation: str) -> str:
    return re.sub(
        r"(Skor\s+[1-5])\s*\([A-E]\)\s*:",
        r"\1:",
        explanation,
        flags=re.IGNORECASE,
    )


def convert(source: dict[str, Any]) -> tuple[dict[str, Any], Counter[str], int]:
    if not isinstance(source, dict) or not isinstance(source.get("sets"), list):
        raise BankValidationError("Root JSON harus berupa objek dengan properti 'sets' berupa array")
    seen_ids: set[str] = set()
    output: list[dict[str, Any]] = []
    skipped: Counter[str] = Counter()
    total = 0

    for set_index, question_set in enumerate(source["sets"]):
        if not isinstance(question_set, dict) or not isinstance(question_set.get("questions"), list):
            raise BankValidationError(f"sets[{set_index}] harus memiliki array 'questions'")
        for question_index, question in enumerate(question_set["questions"]):
            question_id, section, options = validate_question(question, set_index, question_index)
            total += 1
            if question_id in seen_ids:
                raise BankValidationError(f"ID soal duplikat: {question_id}")
            seen_ids.add(question_id)
            topic = question["topic"]
            # Validate objective answer keys even for generator-only TIU items
            # that will not be included in this text payload.
            answer = question.get("answer")
            if section in {"TWK", "TIU"} and (not isinstance(answer, str) or answer not in tuple(LETTERS)):
                raise BankValidationError(f"{question_id}: answer harus persis salah satu dari A-E")
            if section == "TWK":
                category = classify_twk(topic)
            elif section == "TIU":
                category = classify_tiu(topic)
            else:
                category = classify_tkp(topic)

            if category is None:
                skipped[f"{section}: {topic}"] += 1
                continue

            item: dict[str, Any] = {
                "k": category,
                "q": encode_text(question["question"]),
                "id": question_id,
                "topic": topic,
                "difficulty": question.get("difficulty", ""),
            }
            if section == "TKP":
                scoring = question.get("scoring")
                if not isinstance(scoring, dict) or set(scoring) != set(LETTERS):
                    raise BankValidationError(f"{question_id}: scoring TKP harus memiliki key A-E")
                if any(type(scoring[key]) is not int for key in LETTERS):
                    raise BankValidationError(f"{question_id}: semua skor TKP harus berupa integer")
                if sorted(scoring.values()) != [1, 2, 3, 4, 5]:
                    raise BankValidationError(f"{question_id}: skor TKP harus berupa lima angka unik 1-5")
                order = sorted(LETTERS, key=lambda key: -scoring[key])
                item.update({
                    "o": [encode_text(next(option["text"] for option in options if option["key"] == key))
                          for key in order],
                    "scores": [int(scoring[key]) for key in order],
                    "tkp": 1,
                })
                rationales = extract_tkp_rationales(question, order)
                if rationales:
                    item["score_rationales"] = rationales
            else:
                answer = question.get("answer")
                if not isinstance(answer, str) or answer not in tuple(LETTERS):
                    raise BankValidationError(f"{question_id}: answer harus persis salah satu dari A-E")
                item.update({
                    "o": [encode_text(option["text"]) for option in options],
                    "a": LETTERS.index(answer),
                })
                if "kecukupan" in topic.casefold():
                    item["fixed"] = 1
                option_notes = question.get("option_explanations")
                if option_notes is not None:
                    if set(option_notes) != set(LETTERS) or any(
                        not isinstance(option_notes[key], str) or not option_notes[key].strip()
                        for key in LETTERS
                    ):
                        raise BankValidationError(f"{question_id}: option_explanations harus memuat A-E non-kosong")
                    item["option_explanations"] = option_notes

            explanation = (
                remove_original_tkp_labels(question["explanation"])
                if section == "TKP"
                else question["explanation"]
            )
            item["p"] = encode_text(explanation)
            output.append(item)

    payload = {
        "version": source.get("question_bank_version"),
        "status": source.get("release_status"),
        "items": output,
    }
    return payload, skipped, total


def main() -> int:
    parser = argparse.ArgumentParser(description="Konversi bank soal Belajar SKD v3 ke format website.")
    parser.add_argument("source", type=Path, help="File JSON master")
    parser.add_argument("destination", type=Path, help="File JSON hasil konversi")
    args = parser.parse_args()

    try:
        with args.source.open("r", encoding="utf-8") as file:
            source = json.load(file)
        payload, skipped, total = convert(source)
        args.destination.parent.mkdir(parents=True, exist_ok=True)
        temporary = args.destination.with_name(args.destination.name + ".tmp")
        with temporary.open("w", encoding="utf-8", newline="\n") as file:
            json.dump(payload, file, ensure_ascii=False, separators=(",", ":"))
            file.write("\n")
        temporary.replace(args.destination)
    except (OSError, json.JSONDecodeError, BankValidationError) as error:
        print(f"Gagal mengonversi bank soal: {error}", file=sys.stderr)
        return 1

    print(f"{len(payload['items'])} soal ditulis ke {args.destination}; {total} diperiksa.")
    if skipped:
        print("Dilewati karena memakai generator website khusus:")
        for topic, count in sorted(skipped.items()):
            print(f"  - {topic}: {count}")
    print(f"Status sumber: {payload.get('status', 'tidak dicantumkan')}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
