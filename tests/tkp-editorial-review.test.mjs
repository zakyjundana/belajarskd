import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = name => JSON.parse(readFileSync(new URL("../question-bank/review/" + name + ".json", import.meta.url)));
const review = read("tkp-editorial-08");
const expected = {
  "05-016": ["CABED", /hadir sebentar/i, /tidak hadir/i],
  "05-027": ["ABCED", /pemilahan/i, /menunggu/i, /menolak/i, /komputer pribadi/i, /tanpa memilah/i],
  "05-045": ["DCBEA", /menyalin/i, /membiarkan/i, /bertanya/i, /melapor/i, /menghapus/i],
  "06-043": ["ECADB", /naskah/i, /menolak karena bosan/i],
  "07-003": ["ADCBE", null, null, null, null, /tanpa kuasa/i],
  "07-024": ["CADBE", /menunda unggahan/i, null, null, /tidak memberi izin/i],
  "07-027": ["CBAED", null, /tanpa mengunduh/i, null, null, /salinan yang tidak dikelola/i],
  "07-039": ["EBCDA", null, /percakapan pribadi/i, null, /bukti keanggotaan yang tidak tersedia/i]
};

test("eight editorial proposals preserve archived option identity and stay outside scoring", () => {
  assert.equal(review.status, "PENDING_INDEPENDENT_REVIEW");
  assert.equal(review.items.length, 8);
  assert.equal(new Set(review.items.map(x => x.thread)).size, 8);
  assert.equal(new Set(review.items.map(x => x.id)).size, 8);
  for (const item of review.items) {
    const [, set, number] = item.id.match(/^SKD26-SET(0[567])-TKP-(\d{3})$/);
    const pr = 46 + Number(set);
    const archive = read("pr-" + pr);
    const source = archive.items.find(q => q.id === item.id);
    assert.equal(item.sourceCommit, archive.sourceCommit);
    assert.ok(item.thread.includes("/pull/" + pr + "#discussion_r"));
    assert.equal(item.question, source.question);
    assert.equal("scoring" in item, false);
    assert.deepEqual(item.options.map(({ key, text }) => ({ key, text })), source.options);
    const [order, ...patterns] = expected[set + "-" + number];
    assert.equal(item.proposedOrder, order);
    assert.equal(order[0], source.answer);
    assert.equal(item.requiresRubricChange, order !== Object.keys(source.scoring)
      .sort((a, b) => source.scoring[b] - source.scoring[a]).join(""));
    assert.equal(new Set(item.options.map(o => o.rationale)).size, 5);
    item.options.forEach((o, i) => {
      assert.ok(o.rationale.trim());
      if (patterns[i]) assert.match(o.rationale, patterns[i]);
      if (set === "06") assert.doesNotMatch(o.rationale, /kekerasan|ancaman|keselamatan/i);
      if (["024A", "027B", "039B"].includes(number + o.key) && set === "07") assert.ok(o.proposedText);
    });
  }
});
