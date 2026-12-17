import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = file => JSON.parse(readFileSync(new URL("../data/" + file, import.meta.url), "utf8"));
const source = read("BelajarSKD_QuestionBank_v3_draft.json").sets.flatMap(s => s.questions);
const runtime = read("bank.json").items;

// The first five cases used to allow two conclusions under a strict reading of "sebagian".
// Each tuple pins the vocabulary and the pre-reconciliation option letter.
const cases = [
  ["0122", "arsip digital", "arsip terverifikasi", "arsip layanan", "E"],
  ["0319", "proposal penelitian", "proposal pendanaan", "proposal yang ditelaah", "E"],
  ["0521", "peserta bersertifikat", "peserta kelas lanjutan", "peserta terdaftar", "E"],
  ["0723", "laporan audit", "laporan yang dipublikasikan", "laporan yang diarsipkan", "E"],
  ["0920", "program prioritas", "program dengan indikator tahunan", "program yang dievaluasi", "C"],
  ["0119", "berkas pengaduan", "berkas digital", "berkas bernomor registrasi", "D"],
  ["0121", "dokumen permohonan", "dokumen bertanda tangan", "dokumen yang disetujui", "A"],
  ["0219", "analis data", "anggota tim evaluasi", "pegawai unit pusat", "C"],
  ["0321", "proposal daerah", "proposal terpilih", "proposal yang didanai", "A"],
  ["0323", "pengajuan daring", "pengajuan dengan lampiran lengkap", "pengajuan yang diterima", "A"],
  ["0421", "sensor luar ruangan", "sensor aktif", "sensor yang dipantau", "D"],
  ["0520", "pegawai cabang", "pegawai yang lulus pelatihan dasar", "pegawai bersertifikat", "A"],
  ["0523", "peserta kelas malam", "peserta yang lulus ujian", "peserta penerima sertifikat", "C"],
  ["0623", "produk lokal", "produk berlabel biru", "produk yang diuji", "D"],
  ["0720", "laporan lapangan", "laporan yang diverifikasi", "laporan bernomor seri", "B"],
  ["0722", "laporan pemeriksaan", "laporan yang ditandatangani", "laporan yang diterbitkan", "C"],
  ["0820", "akun unit daerah", "akun yang terverifikasi", "akun dengan akses portal", "E"],
  ["0919", "program daerah", "program dengan target terukur", "program yang didanai", "D"],
  ["0922", "program kesehatan", "program prioritas", "program yang dipantau", "B"],
  ["1019", "lokasi proyek", "lokasi yang dipetakan", "lokasi yang diaudit", "C"],
  ["1020", "area penyimpanan", "area terbatas", "area pameran", "D"],
  ["1023", "gedung kantor", "gedung prioritas", "gedung yang diperiksa", "B"],
  ["1022", "lokasi kerja", "lokasi yang dipetakan", "lokasi yang diperiksa", "C"]
];

// A universe is a nonempty selection of the eight possible membership regions.
// For these unary statements, duplicating a member never changes their truth.
const regions = Array.from({ length: 8 }, (_, i) => i);
const worlds = Array.from({ length: 255 }, (_, i) =>
  regions.filter(region => (i + 1) & (1 << region)));

function interpret(text, terms) {
  // Only accept the explicit forms used by these items. Fail on an unknown noun or quantifier.
  const match = text.match(/^(Setiap|Semua|Tidak satu pun|Setidaknya satu|Paling sedikit satu) (.+?) (merupakan|adalah|bukan) (.+?)(?: (tetapi bukan|dan bukan|sekaligus) (.+))?\.$/u);
  assert.ok(match, text);
  const [, quantifier, subject, relation, target, connector, extra] = match;
  const member = noun => {
    const index = terms.indexOf(noun);
    assert.notEqual(index, -1, noun);
    return region => Boolean(region & (1 << index));
  };
  const belongs = member(subject);
  const predicate = member(target);
  const additional = extra ? member(extra) : null;
  const matches = r => (relation === "bukan" ? !predicate(r) : predicate(r))
    && (!additional || additional(r) === (connector === "sekaligus"));
  if (quantifier === "Setiap" || quantifier === "Semua") return world => world.every(r => !belongs(r) || matches(r));
  if (quantifier === "Tidak satu pun") return world => !world.some(r => belongs(r) && matches(r));
  return world => world.some(r => belongs(r) && matches(r));
}

for (const [code, x, y, z, key] of cases) {
  const id = "SKD26-SET" + code.slice(0, 2) + "-TIU-0" + code.slice(2);
  test(id + " has one necessary conclusion and four distinct distractors", () => {
    const q = source.find(row => row.id === id);
    const item = runtime.find(row => row.id === id);
    assert.equal(q.review_status, "perlu_tinjauan_SME");
    assert.equal(q.difficulty, "Belum dikalibrasi");
    assert.doesNotMatch(JSON.stringify(q), /\bsebagian\b/iu);
    const sentences = q.question.split(/(?<=\.) /);
    assert.equal(sentences.length, 3);
    const parse = sentence => interpret(sentence, [x, y, z]);
    const premises = sentences.slice(0, 2).map(parse);
    const feasible = worlds.filter(w => premises.every(p => p(w)));
    assert.ok(feasible.length > 0, "inconsistent premises");
    const signatures = q.options.map(o => feasible.map(parse(o.text)));
    assert.equal(new Set(signatures.map(v => v.join())).size, 5, "equivalent choices");
    assert.ok(signatures.every(values => values.some(Boolean)), "choice contradicted by all models");
    const necessary = q.options.filter((o, i) => signatures[i].every(Boolean));
    assert.deepEqual(necessary.map(o => o.key), [key]);
    assert.equal(q.answer, key);
    assert.equal(item.k, "sil");
    assert.equal(item.q, q.question);
    assert.equal(item.p, q.explanation);
    assert.equal(item.a, "ABCDE".indexOf(key));
    assert.deepEqual(item.o, q.options.map(o => o.text));
    assert.deepEqual(item.option_explanations, q.option_explanations);
    for (const o of q.options) {
      assert.ok(q.option_explanations[o.key].startsWith(o.key === key ? "Tepat:" : "Tidak tepat:"));
    }
  });
}

test("the five priority cases allow a universe with no positive overlap", () => {
  for (const [code, x, y, z] of cases.slice(0, 5)) {
    const id = "SKD26-SET" + code.slice(0, 2) + "-TIU-0" + code.slice(2);
    const q = source.find(row => row.id === id);
    const terms = [x, y, z];
    const premises = q.question.split(/(?<=\.) /).slice(0, 2).map(s => interpret(s, terms));
    // A single X in Z outside Y is sufficient. No second X in Y is required.
    const oneWitness = [0b101];
    assert.ok(premises.every(p => p(oneWitness)), id);
    const positive = interpret(`Setidaknya satu ${z} merupakan ${y}.`, terms);
    assert.equal(positive(oneWitness), false);
    const both = [0b101, 0b111];
    assert.ok(premises.every(p => p(both)), id);
    assert.equal(positive(both), true);
  }
});
