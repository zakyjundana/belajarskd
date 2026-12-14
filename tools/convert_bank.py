"""Convert canonical Belajar SKD v3 JSON to the compact website bank.

Usage:
  python3 tools/convert_bank.py data/BelajarSKD_QuestionBank_v3_draft.json data/bank.json
"""
import sys
import json
import html
import re

SRC, DST = sys.argv[1], sys.argv[2]
L = "ABCDE"


def twk(topic):
    topic = topic.lower()
    mappings = [
        ("bhs", ["bahasa"]),
        ("bel", ["bela negara", "ketahanan", "wawasan nusantara"]),
        ("int", ["integritas", "antikorupsi", "akuntabilitas", "pemerintahan bersih",
                 "etika", "netralitas", "profesionalisme", "kolaborasi",
                 "pelayanan", "kebijakan", "lingkungan"]),
        ("nas", ["nasionalisme", "anti-radikalisme", "keadilan",
                 "demokrasi", "hak berpendapat"]),
    ]
    for code, words in mappings:
        if any(word in topic for word in words):
            return code
    return "kon"


def tiu(topic):
    topic = topic.lower()
    if "silogisme" in topic:
        return "sil"
    if "induktif" in topic:
        return "ind"
    if "analitis" in topic or "kecukupan" in topic:
        return "ana"
    if "perbandingan" in topic:
        return "kec"
    if any(word in topic for word in ("persentase", "kecepatan", "interpretasi")):
        return "cer"
    if "deret angka" in topic:
        return "der"
    if any(word in topic for word in ("rotasi arah", "pertambahan jumlah", "pola posisi")):
        return "fse"
    if "matriks simbol" in topic:
        return "fma"
    return None


def tkp(topic):
    topic = topic.lower()
    mappings = [
        # Word-boundary matching: list the full word too, or "Anti Radikalisme" falls through to "pro".
        ("rad", ["radikal", "radikalisme"]),
        ("tik", ["teknologi", "informasi", "ai", "data", "digital"]),
        ("sos", ["sosial", "empati", "inklusif", "perspektif", "keadilan"]),
        ("jej", ["jejaring", "kerja sama", "lintas unit", "komunikasi", "negosiasi", "konflik"]),
        ("pel", ["pelayanan", "antrean", "pengaduan", "masyarakat", "pengguna", "darurat"]),
    ]
    for code, words in mappings:
        if any(re.search(r"\b" + re.escape(word) + r"\b", topic) for word in words):
            return code
    return "pro"


def txt(value):
    return html.escape(str(value)).replace("\n", "<br>")


def ordered_tkp_keys(question):
    scoring = question.get("scoring")
    if not isinstance(scoring, dict) or set(scoring) != set(L):
        raise ValueError(f"{question.get('id')}: TKP scoring must define A-E")
    values = [int(scoring[key]) for key in L]
    if sorted(values) != [1, 2, 3, 4, 5]:
        raise ValueError(f"{question.get('id')}: TKP scores must contain 1-5 exactly once")
    return sorted(L, key=lambda key: -int(scoring[key]))


def extract_tkp_score_rationales(explanation, scoring, ordered_keys):
    """Remap structured source-letter rationales to compact sorted-option letters."""
    pattern = re.compile(r"Skor\s+([1-5])\s*\(([A-E])\)\s*:\s*", re.IGNORECASE)
    matches = list(pattern.finditer(explanation or ""))
    if len(matches) != 5:
        return None

    result = {}
    for index, match in enumerate(matches):
        score = int(match.group(1))
        source_key = match.group(2).upper()
        if int(scoring[source_key]) != score:
            return None
        end = matches[index + 1].start() if index + 1 < len(matches) else len(explanation)
        rationale = explanation[match.end():end].strip(" ;\n\t")
        if not rationale:
            return None
        compact_key = L[ordered_keys.index(source_key)]
        result[compact_key] = f"Skor {score} — {rationale}"

    if set(result) != set(L):
        return None
    return result


def remove_original_tkp_letters(explanation):
    """Do not leave source A-E labels after options are reordered and reshuffled."""
    return re.sub(
        r"(Skor\s+[1-5])\s*\([A-E]\)\s*:",
        r"\1:",
        explanation or "",
        flags=re.IGNORECASE,
    )


source = json.load(open(SRC, encoding="utf-8"))
output = []
skipped = 0

for question_set in source["sets"]:
    for question in question_set["questions"]:
        section = question["section"]
        topic = question["topic"]
        code = twk(topic) if section == "TWK" else tiu(topic) if section == "TIU" else tkp(topic)
        if not code:
            skipped += 1
            continue

        item = {
            "k": code,
            "q": txt(question["question"]),
            "id": question["id"],
            "topic": question.get("topic", ""),
            "difficulty": question.get("difficulty", ""),
        }

        if section == "TKP":
            order = ordered_tkp_keys(question)
            item.update({
                "o": [
                    txt(next(option["text"] for option in question["options"] if option["key"] == key))
                    for key in order
                ],
                "scores": [int(question["scoring"][key]) for key in order],
                "tkp": 1,
            })
            rationales = extract_tkp_score_rationales(
                question.get("explanation", ""),
                question["scoring"],
                order,
            )
            if rationales:
                item["score_rationales"] = rationales
            explanation = remove_original_tkp_letters(question.get("explanation", ""))
        else:
            item.update({
                "o": [txt(option["text"]) for option in question["options"]],
                "a": L.index(question["answer"]),
            })
            if "kecukupan" in topic.lower():
                item["fixed"] = 1
            option_notes = question.get("option_explanations")
            if option_notes is not None:
                if set(option_notes) != set(L) or any(not str(option_notes[key]).strip() for key in L):
                    raise ValueError(str(question.get("id")) + ": option_explanations must define non-empty A-E")
                item["option_explanations"] = option_notes
            explanation = question.get("explanation", "")

        item["p"] = txt(explanation)
        output.append(item)

result = {
    "version": source.get("question_bank_version"),
    "status": source.get("release_status"),
    "items": output,
}
with open(DST, "w", encoding="utf-8") as destination:
    json.dump(result, destination, ensure_ascii=False, separators=(",", ":"))

print(
    f"{len(output)} soal ditulis ke {DST}, {skipped} dilewati "
    "(soal deret/figural kanonis masuk sebagai pool tetap; generator dinamis tetap tersedia)"
)
