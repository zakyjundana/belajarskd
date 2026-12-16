#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const normalizeStem = (value) => String(value ?? "").replace(/<br\s*\/?\s*>/gi, "\n").trim();

export function validateSMEAnnotationPack(bank, pack) {
  const errors=[];
  if (pack?.provenance !== "REAL_CANONICAL_BANK_UNLABELED_CANDIDATES") errors.push("Pack provenance must identify real canonical-bank candidates.");
  if (!Array.isArray(pack?.pairs) || !pack.pairs.length) errors.push("Pack must contain pairs.");
  const source = new Map((bank?.items ?? []).map((item) => [item.id, item]));
  const pairIds = new Set();
  for (const pair of pack.pairs ?? []) {
    if (!pair.pair_id || pairIds.has(pair.pair_id)) errors.push("Missing or duplicate pair_id: " + pair.pair_id);
    pairIds.add(pair.pair_id);
    for (const side of ["source_a","source_b"]) {
      const ref=pair[side], item=source.get(ref?.question_id);
      if (!item) { errors.push(pair.pair_id+": unknown source ID "+ref?.question_id); continue; }
      if (normalizeStem(ref.stem)!==normalizeStem(item.q)) errors.push(pair.pair_id+": source stem mismatch for "+ref.question_id);
    }
    for (const reviewer of ["reviewer_1","reviewer_2"]) {
      if (pair[reviewer]?.label || pair[reviewer]?.rationale || pair[reviewer]?.reviewer_id) {
        errors.push(pair.pair_id+": reviewer fields must remain blank before annotation.");
      }
    }
    if (pair.adjudication?.final_label || pair.adjudication?.reason) errors.push(pair.pair_id+": adjudication must remain blank before review.");
    if (pair.label_definition !== "BLANK_PENDING_SME; do not infer a label from stratum or machine similarity") {
      errors.push(pair.pair_id+": missing pending-label safeguard.");
    }
  }
  return { valid: errors.length===0, errors, pairCount: pack.pairs?.length ?? 0, sourceItemCount: source.size };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const bankPath=process.argv[2] ?? "data/bank.json";
  const packPath=process.argv[3] ?? "data/calibration/sme-annotation-pack-001.json";
  const result=validateSMEAnnotationPack(JSON.parse(readFileSync(bankPath,"utf8")),JSON.parse(readFileSync(packPath,"utf8")));
  console.log(JSON.stringify(result,null,2));
  if(!result.valid)process.exitCode=1;
}
