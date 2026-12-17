import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";

const root = new URL("../", import.meta.url);
const read = (path) => readFile(new URL(path, root), "utf8");

const BANK_SCRIPTS = [
  "batch-01",
  "batch-02",
  "legacy-tiu-rationales",
  "legacy-tkp-rationales",
  "batch-02-editorial-explanations",
  "batch-02-tkp-calibration"
];

// Runs app.js from the start through the question renderer, with the real
// question-bank scripts loaded first, and a stubbed fetch for /data/bank.json.
// `beforeFetchResolves` runs synchronously after app.js executes, before the
// stubbed fetch settles, so a test can snapshot Q or spy on it.
async function loadApp(fetchImpl, beforeFetchResolves) {
  const source = await read("assets/app.js");
  const end = source.indexOf("const DEVICE_KEY=");
  assert.ok(end > 0, "end of question renderer should exist");
  const head = source.slice(0, end) +
    "\nglobalThis.__Q=Q;globalThis.__BANK=BANK;globalThis.__pool=pool;globalThis.__inst=inst;globalThis.__T=T;globalThis.__GEN=GEN;globalThis.__render=qHTML;globalThis.__feedback=practiceFeedback;}";

  const win = {};
  const warnings = [];
  const sandbox = {
    window: win,
    console: { ...console, warn: (...args) => warnings.push(args) },
    location: { hash: "" },
    document: { querySelector: () => null, querySelectorAll: () => [] },
    fetch: fetchImpl
  };
  sandbox.globalThis = sandbox;
  for (const name of BANK_SCRIPTS) {
    runInNewContext(await read(`question-bank/${name}.js`), sandbox, { filename: name });
  }
  Object.assign(sandbox, win);
  runInNewContext(head, sandbox, { filename: "assets/app.js" });
  const before = sandbox.__Q.map((x) => x.id || x.q);
  if (beforeFetchResolves) beforeFetchResolves(sandbox);
  await new Promise((resolve) => setTimeout(resolve, 20));
  return { sandbox, win, warnings, before };
}

const okResponse = (body) => async () => ({ ok: true, status: 200, json: async () => body });

test("bank v3 replaces every matching Batch 02 item exactly once", async () => {
  const bank = JSON.parse(await read("data/bank.json"));
  const { sandbox, win } = await loadApp(okResponse(bank));
  const status = win.SKD_BANK_V3_STATUS;

  assert.equal(status.loaded, true);
  assert.equal(status.status, "draft_requires_SME_review");
  assert.equal(status.count, bank.items.length);
  assert.equal(status.replaced, bank.items.length);

  const all = sandbox.__Q.concat(sandbox.__BANK);
  const ids = all.map((x) => x.id).filter(Boolean);
  assert.equal(ids.length, new Set(ids).size, "no duplicate question IDs after import");
  for (const id of win.SKD_BATCH_02.questions.map((q) => q.id)) {
    assert.ok(ids.includes(id), `Batch 02 ID ${id} should still be present`);
  }
});

test("bank v3 items instantiate with correct keys and TKP weights", async () => {
  const bank = JSON.parse(await read("data/bank.json"));
  const { sandbox } = await loadApp(okResponse(bank));
  for (const raw of sandbox.__BANK) {
    const item = sandbox.__inst(raw);
    if (raw.tkp) {
      assert.deepEqual([...item.w].sort(), [1, 2, 3, 4, 5], raw.id);
      assert.equal(item.o[item.w.indexOf(5)], raw.o[0], `${raw.id}: best TKP option scores 5`);
    } else {
      assert.equal(item.o[item.a], raw.o[raw.a], `${raw.id}: answer key survives shuffling`);
    }
  }
});

test("built-in bank is untouched when the fetch fails", async () => {
  const { sandbox, win, warnings, before } = await loadApp(async () => ({ ok: false, status: 302 }));
  assert.equal(win.SKD_BANK_V3_STATUS.loaded, false);
  assert.equal(sandbox.__BANK.length, 0);
  assert.deepEqual(sandbox.__Q.map((x) => x.id || x.q), before);
  assert.equal(warnings.length, 1);
});

test("built-in bank is untouched when the response is not JSON", async () => {
  const { sandbox, win, before } = await loadApp(async () => ({
    ok: true,
    status: 200,
    json: async () => JSON.parse("<!doctype html>")
  }));
  assert.equal(win.SKD_BANK_V3_STATUS.loaded, false);
  assert.deepEqual(sandbox.__Q.map((x) => x.id || x.q), before);
});

test("an invalid item aborts the whole import without changing the built-in bank", async () => {
  const bank = JSON.parse(await read("data/bank.json"));
  bank.items[0] = { ...bank.items[0], o: bank.items[0].o.slice(0, 4) };
  const { sandbox, win, before } = await loadApp(okResponse(bank));
  assert.equal(win.SKD_BANK_V3_STATUS.loaded, false);
  assert.equal(sandbox.__BANK.length, 0);
  assert.deepEqual(sandbox.__Q.map((x) => x.id || x.q), before);
});

test("an ID missing from Batch 02 aborts the import before Q is spliced", async () => {
  const bank = JSON.parse(await read("data/bank.json"));
  // Every other item still matches Batch 02, so a late check would already
  // have spliced 1,029 items out of Q before noticing the unknown ID.
  bank.items[bank.items.length - 1] = { ...bank.items[bank.items.length - 1], id: "SKD26-SET99-TKP-999" };

  let snapshot = null;
  let spliceCalls = 0;
  const { sandbox, win, warnings } = await loadApp(okResponse(bank), (sb) => {
    snapshot = sb.__Q.slice();
    const originalSplice = sb.__Q.splice;
    sb.__Q.splice = function (...args) {
      spliceCalls += 1;
      return originalSplice.apply(this, args);
    };
  });

  assert.equal(spliceCalls, 0, "Q.splice must not run when an ID is missing");
  assert.equal(sandbox.__Q.length, snapshot.length);
  snapshot.forEach((item, i) => assert.equal(sandbox.__Q[i], item, `Q[${i}] must be the same object as before fetch`));
  assert.equal(sandbox.__BANK.length, 0);
  assert.equal(win.SKD_BANK_V3_STATUS.loaded, false);
  assert.equal(win.SKD_BANK_V3_STATUS.status, "unavailable");
  assert.equal(warnings.length, 1);
  assert.match(String(warnings[0][1]?.message), /tidak cocok dengan Batch 02: 1 item/);
});

test("bank.json stays marked as a draft pending SME review", async () => {
  const bank = JSON.parse(await read("data/bank.json"));
  assert.equal(bank.status, "draft_requires_SME_review");
  assert.equal(bank.items.length, 1100);
});

test("TKP review renders plain breaks only after reveal and preserves shuffled rationale labels", async () => {
  const { sandbox } = await loadApp(okResponse(JSON.parse(await read("data/bank.json"))));
  const item = {
    q: "Contoh",
    tkp: 1,
    p: "Satu<br>Dua<BR/>Tiga<br />Empat",
    o: ["C", "A", "B", "E", "D"],
    optionIndexes: [2, 0, 1, 4, 3],
    w: [3, 5, 4, 1, 2],
    raw: { score_rationales: { A: "Alasan A", B: "Alasan B", C: "Alasan C<Br />Lanjutan", D: "Alasan D", E: "Alasan E" } }
  };
  assert.doesNotMatch(sandbox.__render(item, 0, false), /Pembahasan|Satu|Alasan|<br>/);
  const html = sandbox.__render(item, 0, true);
  assert.ok(html.includes("<b>Pembahasan</b>Satu<br>Dua<br>Tiga<br>Empat</div>"));
  assert.ok(html.includes("<li><b>A.</b> Alasan C<br>Lanjutan</li><li><b>B.</b> Alasan A</li>"));
});

test("review keeps other markup, attributed breaks and pre-escaped text literal", async () => {
  const { sandbox } = await loadApp(okResponse(JSON.parse(await read("data/bank.json"))));
  const item = {
    q: "Contoh",
    o: ["A<br>B", "B", "C", "D", "E"],
    a: 0,
    p: '<br class="note"><b>teks</b> &lt;br&gt;',
    option_explanations: { A: "A & B<br><i>catatan</i>" }
  };
  const html = sandbox.__render(item, 0, true);
  assert.ok(html.includes("A&lt;br&gt;B"));
  assert.ok(html.includes("&lt;br class=&quot;note&quot;&gt;&lt;b&gt;teks&lt;/b&gt; &amp;lt;br&amp;gt;"));
  assert.ok(html.includes("<li><b>A.</b> A &amp; B<br>&lt;i&gt;catatan&lt;/i&gt;</li>"));
});

test("practice feedback renders concept, selected and shuffled option breaks without interpreting markup", async () => {
  const { sandbox } = await loadApp(okResponse(JSON.parse(await read("data/bank.json"))));
  const item = {
    tkp: 1, o: ["C", "A", "B", "E", "D"], optionIndexes: [2, 0, 1, 4, 3],
    w: [3, 5, 4, 1, 2], p: 'Skor 5<br>Skor 4<BR />Skor 3<br class="note">',
    raw: { score_rationales: { A: "Lima", B: "Empat", C: "Tiga<br/>Lanjut<i>", D: "Dua", E: "Satu" } }
  };
  const html = sandbox.__feedback(item, 0);
  assert.ok(html.includes("Pembahasan konsep</b><p>Skor 5<br>Skor 4<br>Skor 3&lt;br class=&quot;note&quot;&gt;"));
  assert.ok(html.includes("Alasan untuk jawabanmu</b><p>Tiga<br>Lanjut&lt;i&gt;</p>"));
  assert.ok(html.includes("<b>A. C</b><small>Skor 3/5</small><p>Tiga<br>Lanjut&lt;i&gt;</p>"));
});
