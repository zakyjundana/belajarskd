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
  "batch-02-objective-option-explanations",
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
      const best = raw.scores ? raw.scores.indexOf(5) : 0;
      assert.equal(item.o[item.w.indexOf(5)], raw.o[best], `${raw.id}: best TKP option scores 5`);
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

test("Set 10 TIU 029 uses only the canonical statements and notes after replacing Batch 02", async () => {
  const id = "SKD26-SET10-TIU-029";
  const bank = JSON.parse(await read("data/bank.json"));
  const { sandbox } = await loadApp(okResponse(bank));
  assert.equal(sandbox.__Q.some(row => row.id === id), false);
  const rows = sandbox.__BANK.filter(row => row.id === id);
  assert.equal(rows.length, 1);
  const item = sandbox.__inst(rows[0]);
  assert.equal(item.o[item.a], "Jumlah layanan tertinggi terjadi pada Februari");
  assert.equal(item.optionIndexes[item.a], 2);
  for (const [display, original] of item.optionIndexes.entries()) {
    const note = item.raw.option_explanations["ABCDE"[original]];
    assert.equal(note.startsWith("Tepat:"), display === item.a);
  }
});

test("all 120 option orders retain each matrix answer and its original A-E notes", async () => {
  const bank = JSON.parse(await read("data/bank.json"));
  const { sandbox } = await loadApp(okResponse(bank));
  const matrices = sandbox.__BANK.filter(item => item.k === "fma");
  assert.equal(matrices.length, 10);
  verifyOptionOrders(sandbox, matrices, "Tepat:");
});

test("all 120 option orders preserve Batch 02 work-rate answers and feedback when v3 is unavailable", async () => {
  const { sandbox } = await loadApp(async () => ({ ok: false, status: 503 }));
  const rates = sandbox.__Q.filter(q => q.id?.startsWith("SKD26-SET") && q.q.includes("bekerja bersama dengan laju tetap"));
  assert.equal(rates.length, 40);
  verifyOptionOrders(sandbox, rates, "Tepat.");
});

function verifyOptionOrders(sandbox, questions, prefix) {
  sandbox.Math = Object.create(Math);
  for (const raw of questions) {
    const orders = new Set();
    for (let seed = 0; seed < 120; seed++) {
      // Enumerate the 5 × 4 × 3 × 2 possible Fisher-Yates choices in this VM only.
      let remaining = seed;
      let width = 5;
      sandbox.Math.random = () => {
        const choice = remaining % width;
        remaining = Math.floor(remaining / width);
        const sample = (choice + 0.5) / width;
        width -= 1;
        return sample;
      };
      const item = sandbox.__inst(raw);
      orders.add(item.optionIndexes.join(""));
      assert.equal(item.o[item.a], raw.o[raw.a], raw.id);
      for (const [display, original] of item.optionIndexes.entries()) {
        const note = item.raw.option_explanations["ABCDE"[original]];
        assert.equal(item.o[display], raw.o[original], raw.id);
        assert.ok(note.includes(item.o[display]), raw.id);
        assert.equal(note.startsWith(prefix), display === item.a, raw.id);
      }
    }
    assert.equal(orders.size, 120, raw.id);
  }
}

test("Set 08 invalid scores or notes reject the whole import and preserve playable fallback", async () => {
  for (const corrupt of [
    x => delete x.scores,
    x => x.scores[0] = x.scores[1],
    x => x.scores[0] = 6,
    x => delete x.score_rationales,
    x => x.score_rationales.A = x.score_rationales.B,
    x => x.score_rationales.A = "Skor " + x.scores[0] + " — "
  ]) {
    const bank = JSON.parse(await read("data/bank.json"));
    const raw = bank.items.find(x => x.id.startsWith("SKD26-SET08-TKP-"));
    corrupt(raw);
    const { sandbox, before, win } = await loadApp(okResponse(bank));
    assert.equal(win.SKD_BANK_V3_STATUS.loaded, false);
    assert.equal(sandbox.__BANK.length, 0);
    assert.deepEqual(sandbox.__Q.map(x => x.id || x.q), before);
    const fallback = sandbox.__Q.find(x => x.id === raw.id);
    assert.deepEqual([...sandbox.__inst(fallback).w].sort(), [1, 2, 3, 4, 5]);
  }
});

test("Set 08 shuffled weights and notes match all 225 canonical pilot options", async () => {
  const { loadSet08Registry } = await import("../scripts/analyze-tkp-set08-pilot.mjs");
  const registry = loadSet08Registry();
  assert.equal(registry.size, 45);
  const { sandbox } = await loadApp(okResponse(JSON.parse(await read("data/bank.json"))));
  for (const [id, source] of registry) {
    const raw = sandbox.__BANK.find(x => x.id === id);
    const item = sandbox.__inst(raw);
    assert.equal(new Set(item.o).size, 5);
    item.o.forEach((text, i) => {
      const canonical = source.options.findIndex(option => option
        .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;").replaceAll("'", "&#x27;").replaceAll("\n", "<br>") === text);
      assert.ok(canonical >= 0, id);
      assert.equal(item.w[i], source.scores[canonical], id);
      assert.equal(raw.score_rationales["ABCDE"[item.optionIndexes[i]]],
        source.scoreRationales["ABCDE"[canonical]], id);
    });
    delete raw.scores;
    assert.throws(() => sandbox.__inst(raw), /Invalid Set 08/);
  }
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

test('generated review replays the original prompt, choices and answer from its seed',async()=>{
  const {sandbox}=await loadApp(async()=>({ok:false}));
  for(const [k,gen] of Object.entries(sandbox.__GEN)){
    const item=sandbox.__inst({gen,k});
    const replay=sandbox.__inst({gen,k,seed:item.seed});
    assert.deepEqual(replay,item);
  }
});
