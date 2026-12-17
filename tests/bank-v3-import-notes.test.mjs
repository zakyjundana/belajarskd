import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

// Regression: `L` is the string "ABCDE". Calling L.every(...) threw a TypeError inside the
// bank v3 import, so the website silently fell back to the legacy Batch 02 pool.
async function loadTransferBankNotes() {
  const source = await readFile(new URL("../assets/app.js", import.meta.url), "utf8");
  const start = source.indexOf("function transferBankNotes(");
  const end = source.indexOf("fetch('/data/bank.json'", start);
  assert.ok(start >= 0 && end > start, "transferBankNotes should precede the bank import");
  const sandbox = {};
  runInNewContext("const L='ABCDE';\n" + source.slice(start, end) +
    "\nglobalThis.transferBankNotes = transferBankNotes;", sandbox);
  return sandbox.transferBankNotes;
}

const notes = (prefix) => Object.fromEntries([..."ABCDE"].map((letter) => [letter, prefix + letter]));

test("bank import keeps complete canonical A-E notes without throwing", async () => {
  const transfer = await loadTransferBankNotes();
  const fresh = { q: "q", o: ["1", "2", "3", "4", "5"], option_explanations: notes("canon-") };
  const old = { q: "q", o: ["1", "2", "3", "4", "5"], option_explanations: notes("legacy-") };
  assert.doesNotThrow(() => transfer(old, fresh, "option_explanations"));
  assert.deepEqual(fresh.option_explanations, notes("canon-"));
});

test("bank import maps legacy notes by option identity only when canonical notes are missing", async () => {
  const transfer = await loadTransferBankNotes();
  const fresh = { q: "q", o: ["3", "1", "2", "5", "4"] };
  const old = { q: "q", o: ["1", "2", "3", "4", "5"], option_explanations: notes("legacy-") };
  transfer(old, fresh, "option_explanations");
  // JSON round-trip: the mapped object is created inside the vm realm.
  assert.deepEqual(JSON.parse(JSON.stringify(fresh.option_explanations)), {
    A: "legacy-C", B: "legacy-A", C: "legacy-B", D: "legacy-E", E: "legacy-D"
  });
});
