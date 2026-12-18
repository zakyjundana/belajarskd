import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validateSMEAnnotationPack } from "../scripts/validate-sme-pack.mjs";

const bank=JSON.parse(readFileSync(new URL("../data/bank.json",import.meta.url),"utf8"));
const pack=JSON.parse(readFileSync(new URL("../data/calibration/sme-annotation-pack-001.json",import.meta.url),"utf8"));

test("SME pack references exact canonical stems and keeps all labels blank",()=>{
 const result=validateSMEAnnotationPack(bank,pack);
 assert.equal(result.valid,true,result.errors.join("\n"));
 assert.equal(result.pairCount,44);
});

test("SME pack validator detects tampered source stems",()=>{
 const changed=structuredClone(pack);
 changed.pairs[0].source_a.stem+=" changed";
 const result=validateSMEAnnotationPack(bank,changed);
 assert.equal(result.valid,false);
 assert.ok(result.errors.some((error)=>error.includes("source stem mismatch")));
});

test("SME pack validator rejects prefilled reviewer labels",()=>{
 const changed=structuredClone(pack);
 changed.pairs[0].reviewer_1.label="DUPLICATE_OR_MATERIALLY_REDUNDANT";
 const result=validateSMEAnnotationPack(bank,changed);
 assert.equal(result.valid,false);
 assert.ok(result.errors.some((error)=>error.includes("reviewer fields must remain blank")));
});

import { createHash } from "node:crypto";
import { lexicalSimilarity } from "../scripts/validate-bank.mjs";
import { parseCsv } from "../scripts/analyze-tkp-set08-pilot.mjs";

test("V7 review forms are blank, blind and aligned with the actual bank blob", () => {
  const bytes = readFileSync(new URL("../data/bank.json", import.meta.url));
  const sha = createHash("sha1").update("blob " + bytes.length + "\0").update(bytes).digest("hex");
  assert.equal(pack.source.blob_sha, sha);
  assert.equal(pack.source.item_count, bank.items.length);
  assert.equal(pack.pair_count, pack.pairs.length);
  const rows = name => parseCsv(readFileSync(new URL("../data/calibration/" + name + ".csv", import.meta.url), "utf8"));
  const master = rows("sme-annotation-pack-001");
  const blind = rows("sme-annotation-pack-001-blind");
  const sheet = rows("sme-adjudication-sheet-001");
  for (const csv of [master, blind, sheet]) {
    assert.deepEqual(csv.map(row => row.pair_id), pack.pairs.map(p => p.pair_id));
  }
  const sources = new Map(bank.items.map(item => [item.id, item]));
  pack.pairs.forEach((p, i) => {
    const fields = { pair_id: p.pair_id };
    for (const side of ["a", "b"]) {
      const s = p["source_" + side];
      assert.equal(s.topic, sources.get(s.question_id).topic);
      fields["source_question_id_" + side] = s.question_id;
      for (const k of ["section", "topic", "stem"]) fields[k + "_" + side] = s[k];
      for (const k of ["question_id", "topic", "stem"]) assert.equal(master[i][k + "_" + side], s[k]);
    }
    const similarity = Number(lexicalSimilarity(p.source_a.stem, p.source_b.stem).toFixed(6));
    assert.equal(p.machine_similarity, similarity);
    assert.equal(Number(master[i].machine_similarity), similarity);
    assert.equal(master[i].candidate_rationale, p.candidate_rationale);
    assert.equal(master[i].stratum, p.stratum);
    assert.deepEqual(blind[i], { ...fields, reviewer_id: "", label: "", rationale: "", confidence: "", reviewed_at: "" });
    for (const row of [sheet[i], master[i]]) {
      for (const [key, value] of Object.entries(row)) {
        if (/^(reviewer|adjudicat|decision|final_label)/.test(key)) assert.equal(value, "", p.pair_id);
      }
    }
    for (const review of [p.reviewer_1, p.reviewer_2, p.adjudication]) {
      assert.ok(Object.values(review).every(v => v === "" || v === false));
    }
  });
});
