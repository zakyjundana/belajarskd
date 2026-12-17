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
