import test from "node:test";
import assert from "node:assert/strict";
import { checkHistory } from "../scripts/d1-ops.mjs";

test("D1 refuses missing, reordered, incomplete historical or unknown migrations", () => {
  const files = Array.from({ length: 8 }, (_, i) => String(i + 1));
  for (const history of [[], files.slice(0, 6), files.slice(1), files.toReversed(), [...files, "9"]]) {
    assert.throws(() => checkHistory(history, files), /Unverified/);
  }
  checkHistory(files.slice(0, 7), files);
  checkHistory(files, files);
});

test("only the verified competition and redeem pair can be staged in reverse", () => {
  const foundation = Array.from({length:7}, (_,i) => String(i+1));
  const redeem = "0008_redeem_system.sql", competition = "0009_competition.sql";
  const expected = [...foundation,redeem,competition];
  checkHistory([...foundation,competition,redeem],expected);
  assert.throws(()=>checkHistory([...foundation,competition],expected),/Unverified/);
  assert.throws(()=>checkHistory([...foundation,competition,"unrelated.sql"],expected),/Unverified/);
  assert.throws(()=>checkHistory([...foundation.toReversed(),competition,redeem],expected),/Unverified/);
});
