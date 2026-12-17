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
