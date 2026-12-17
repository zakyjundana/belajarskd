import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CONVERTER = ROOT / "tools" / "convert_bank.py"
SOURCE = ROOT / "data" / "BelajarSKD_QuestionBank_v3_draft.json"


class ConvertBankTests(unittest.TestCase):
    def test_verbal_logic_aliases_preserve_all_fixed_pools(self):
        bank = json.loads(SOURCE.read_text(encoding="utf8"))
        questions = bank["sets"][0]["questions"]
        targets = [q for q in questions if q["topic"] == "Verbal – Silogisme"][:2]
        self.assertEqual(len(targets), 2)
        for question, label in zip(targets, ["Kondisional", "Disjungtif"]):
            question["topic"] = "Verbal – " + label
        with tempfile.TemporaryDirectory() as temp:
            source, output = Path(temp) / "source.json", Path(temp) / "output.json"
            source.write_text(json.dumps(bank), encoding="utf8")
            result = self.run_converter(source, output)
            self.assertEqual(result.returncode, 0, result.stderr)
            items = {q["id"]: q for q in json.loads(output.read_text(encoding="utf8"))["items"]}
            self.assertEqual(len(items), 1100)
            for target in targets:
                self.assertEqual(items[target["id"]]["k"], "sil")

    def run_converter(self, source_path, output_path):
        return subprocess.run(
            [sys.executable, str(CONVERTER), str(source_path), str(output_path)],
            cwd=ROOT, text=True, capture_output=True, check=False,
        )

    def test_current_master_converts_with_explicit_70_generator_pools(self):
        with tempfile.TemporaryDirectory() as temp:
            output = Path(temp) / "bank.json"
            result = self.run_converter(SOURCE, output)
            self.assertEqual(result.returncode, 0, result.stderr)
            payload = json.loads(output.read_text(encoding="utf-8"))
            self.assertEqual(payload["version"], "3.0.0-draft")
            self.assertEqual(payload["status"], "draft_requires_SME_review")
            self.assertEqual(len(payload["items"]), 1100)
            self.assertIn("1100 diperiksa.", result.stdout)
            self.assertEqual(sum(1 for item in payload["items"] if item.get("tkp") == 1), 450)

    def test_tkp_classifier_matches_ai_as_a_whole_word_only(self):
        source = json.loads(SOURCE.read_text(encoding="utf-8"))
        target = next(
            question
            for question_set in source["sets"]
            for question in question_set["questions"]
            if question.get("section") == "TKP"
        )
        target["topic"] = "Pelayanan publik yang baik"
        target_id = target["id"]
        with tempfile.TemporaryDirectory() as temp:
            src = Path(temp) / "source.json"
            dst = Path(temp) / "bank.json"
            src.write_text(json.dumps(source), encoding="utf-8")
            result = self.run_converter(src, dst)
            self.assertEqual(result.returncode, 0, result.stderr)
            payload = json.loads(dst.read_text(encoding="utf-8"))
            item = next(item for item in payload["items"] if item["id"] == target_id)
            self.assertEqual(item["k"], "pel")

    def test_tkp_classifier_does_not_match_pengguna_inside_penggunaan(self):
        source = json.loads(SOURCE.read_text(encoding="utf-8"))
        target = next(
            question
            for question_set in source["sets"]
            for question in question_set["questions"]
            if question.get("section") == "TKP"
        )
        target["topic"] = "Etika penggunaan fasilitas"
        target_id = target["id"]
        with tempfile.TemporaryDirectory() as temp:
            src = Path(temp) / "source.json"
            dst = Path(temp) / "bank.json"
            src.write_text(json.dumps(source), encoding="utf-8")
            result = self.run_converter(src, dst)
            self.assertEqual(result.returncode, 0, result.stderr)
            payload = json.loads(dst.read_text(encoding="utf-8"))
            item = next(item for item in payload["items"] if item["id"] == target_id)
            self.assertEqual(item["k"], "pro")

    def test_generator_only_tiu_with_invalid_answer_fails(self):
        source = json.loads(SOURCE.read_text(encoding="utf-8"))
        target = next(
            question
            for question_set in source["sets"]
            for question in question_set["questions"]
            if question.get("section") == "TIU" and "deret angka" in question.get("topic", "").casefold()
        )
        target["answer"] = "F"
        with tempfile.TemporaryDirectory() as temp:
            src = Path(temp) / "source.json"
            dst = Path(temp) / "bank.json"
            src.write_text(json.dumps(source), encoding="utf-8")
            result = self.run_converter(src, dst)
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(dst.exists())
            self.assertIn("answer harus persis salah satu dari A-E", result.stderr)

    def test_generator_only_tiu_rejects_multicharacter_answer(self):
        source = json.loads(SOURCE.read_text(encoding="utf-8"))
        target = next(
            question
            for question_set in source["sets"]
            for question in question_set["questions"]
            if question.get("section") == "TIU" and "deret angka" in question.get("topic", "").casefold()
        )
        target["answer"] = "AB"
        with tempfile.TemporaryDirectory() as temp:
            src = Path(temp) / "source.json"
            dst = Path(temp) / "bank.json"
            src.write_text(json.dumps(source), encoding="utf-8")
            result = self.run_converter(src, dst)
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(dst.exists())
            self.assertIn("answer harus persis salah satu dari A-E", result.stderr)

    def test_missing_question_id_fails_without_creating_output(self):
        source = json.loads(SOURCE.read_text(encoding="utf-8"))
        del source["sets"][0]["questions"][0]["id"]
        with tempfile.TemporaryDirectory() as temp:
            src = Path(temp) / "source.json"
            dst = Path(temp) / "bank.json"
            src.write_text(json.dumps(source), encoding="utf-8")
            result = self.run_converter(src, dst)
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(dst.exists())
            self.assertIn("ID soal wajib", result.stderr)

    def test_empty_question_id_fails_without_creating_output(self):
        source = json.loads(SOURCE.read_text(encoding="utf-8"))
        source["sets"][0]["questions"][0]["id"] = "  "
        with tempfile.TemporaryDirectory() as temp:
            src = Path(temp) / "source.json"
            dst = Path(temp) / "bank.json"
            src.write_text(json.dumps(source), encoding="utf-8")
            result = self.run_converter(src, dst)
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(dst.exists())
            self.assertIn("ID soal wajib", result.stderr)

    def test_tkp_duplicate_scores_fail_without_creating_output(self):
        source = json.loads(SOURCE.read_text(encoding="utf-8"))
        target = next(
            question
            for question_set in source["sets"]
            for question in question_set["questions"]
            if question.get("section") == "TKP"
        )
        target["scoring"] = {"A": 5, "B": 4, "C": 3, "D": 2, "E": 2}
        with tempfile.TemporaryDirectory() as temp:
            src = Path(temp) / "source.json"
            dst = Path(temp) / "bank.json"
            src.write_text(json.dumps(source), encoding="utf-8")
            result = self.run_converter(src, dst)
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(dst.exists())
            self.assertIn("lima angka unik 1-5", result.stderr)

    def test_tkp_scores_must_be_exactly_integers_one_to_five(self):
        source = json.loads(SOURCE.read_text(encoding="utf-8"))
        target = next(
            question
            for question_set in source["sets"]
            for question in question_set["questions"]
            if question.get("section") == "TKP"
        )
        target["scoring"] = {"A": 5, "B": 4, "C": 3, "D": 2.5, "E": 1}
        with tempfile.TemporaryDirectory() as temp:
            src = Path(temp) / "source.json"
            dst = Path(temp) / "bank.json"
            src.write_text(json.dumps(source), encoding="utf-8")
            result = self.run_converter(src, dst)
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(dst.exists())
            self.assertIn("integer", result.stderr)

    def test_unknown_section_fails_without_creating_output(self):
        source = json.loads(SOURCE.read_text(encoding="utf-8"))
        source["sets"][0]["questions"][0]["section"] = "TKA"
        with tempfile.TemporaryDirectory() as temp:
            src = Path(temp) / "source.json"
            dst = Path(temp) / "bank.json"
            src.write_text(json.dumps(source), encoding="utf-8")
            result = self.run_converter(src, dst)
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(dst.exists())
            self.assertIn("section tidak dikenal", result.stderr)

    def test_duplicate_ids_fail(self):
        source = json.loads(SOURCE.read_text(encoding="utf-8"))
        source["sets"][0]["questions"][1]["id"] = source["sets"][0]["questions"][0]["id"]
        with tempfile.TemporaryDirectory() as temp:
            src = Path(temp) / "source.json"
            dst = Path(temp) / "bank.json"
            src.write_text(json.dumps(source), encoding="utf-8")
            result = self.run_converter(src, dst)
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(dst.exists())
            self.assertIn("ID soal duplikat", result.stderr)

    def test_invalid_option_set_fails(self):
        source = json.loads(SOURCE.read_text(encoding="utf-8"))
        source["sets"][0]["questions"][0]["options"].pop()
        with tempfile.TemporaryDirectory() as temp:
            src = Path(temp) / "source.json"
            dst = Path(temp) / "bank.json"
            src.write_text(json.dumps(source), encoding="utf-8")
            result = self.run_converter(src, dst)
            self.assertNotEqual(result.returncode, 0)
            self.assertFalse(dst.exists())
            self.assertIn("tepat 5 opsi", result.stderr)


if __name__ == "__main__":
    unittest.main()
