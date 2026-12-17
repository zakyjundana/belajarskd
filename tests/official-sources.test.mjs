import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const app = read("assets/app.js");
const home = read("index.html");
const account = read("account.html");
const blogIndex = read("blog/index.html");
const blogArticle = read("blog/panduan-belajar-skd-cpns-2026-dari-nol/index.html");

test("the main learning surface clearly distinguishes government references from editorial practice content", () => {
  assert.match(home, /Rujukan resmi pemerintah/);
  assert.match(home, /bukan naskah soal resmi BKN\/PANRB/);
  assert.match(home, /ikuti pengumuman terbaru dari BKN/);
  assert.match(account, /Catatan rujukan seleksi/);
  assert.match(blogIndex, /bukan naskah resmi BKN\/PANRB/);
  assert.match(blogArticle, /bukan naskah resmi BKN\/PANRB/);
});

test("the displayed SKD subject labels and ordering follow KepmenPANRB 674/2026", () => {
  assert.match(app, /Empat Konsensus Kebangsaan/);
  assert.match(app, /Adaptasi terhadap Perkembangan TIK/);
  assert.ok(app.indexOf("{k:'sil'") < app.indexOf("{k:'ind'"));
  assert.ok(app.indexOf("{k:'ind'") < app.indexOf("{k:'ana'"));
  assert.ok(app.indexOf("{k:'fse'") < app.indexOf("{k:'fan'"));
  assert.match(app, /Perbandingan kuantitatif mengukur kemampuan menarik kesimpulan berdasarkan dua atau tiga data kuantitatif/);
  assert.doesNotMatch(app, /const KD\s*=|kd\(/);
  assert.doesNotMatch(app.toLowerCase(), /kecukupan data/);
});

test("general and special needs thresholds are shown with the right context", () => {
  assert.match(home, /TWK ≥65, TIU ≥80, dan TKP ≥166/);
  assert.match(home, /Cum laude dan diaspora:<\/strong> nilai kumulatif SKD minimal 311 dan TIU minimal 85/);
  assert.match(home, /Penyandang disabilitas dan putra\/putri Papua:<\/strong> nilai kumulatif SKD minimal 286 dan TIU minimal 60/);
  assert.match(home, /550<\/b><span>skor maksimal<\/span>/);
  assert.doesNotMatch(home, /311<\/b><span>total ambang/);
});

test("the app does not show an unsupported exact SKD date or imply official selection results", () => {
  assert.doesNotMatch(home, /skd-countdown-dialog|hari ke SKD|2 Februari 2027/);
  assert.doesNotMatch(app, /SKD_START_AT|initSkdCountdown|2027-02-02/);
  assert.match(home, /rencana SKD\/SKB 2027/);
  assert.match(app, /Memenuhi indikator simulasi ambang batas kebutuhan umum/);
  assert.match(app, /Memenuhi ambang umum/);
});

test("the 1,100-question Batch 02 bank is disclosed as independent and still under substantive review", () => {
  const context = { window: {} };
  vm.runInNewContext(read("question-bank/batch-02.js"), context, { filename: "batch-02.js" });
  const bank = context.window.SKD_BATCH_02;
  assert.equal(bank.question_count, 1100);
  assert.equal(bank.questions.length, 1100);
  assert.equal(bank.official_question_bank, false);
  assert.equal(bank.content_review_status, "review_required");
  assert.match(bank.editorial_notice, /Bukan soal resmi/);
  assert.match(app, /isi bank editorial masih ditinjau bertahap/);
});


test("the full Batch 02 bank passes substantive structural and bias regression checks", () => {
  const context = { window: {} };
  const load = (path) => vm.runInNewContext(read(path), context, { filename: path });
  load("question-bank/batch-02.js");
  load("question-bank/batch-02-editorial-explanations.js");
  load("question-bank/batch-02-tkp-calibration.js");
  load("question-bank/batch-02-tkp-calibration-rest.js");

  const questions = context.window.SKD_BATCH_02.questions;
  assert.equal(questions.length, 1100);
  assert.equal(new Set(questions.map((question) => question.id)).size, 1100);

  const normalize = (value) => String(value || "").replace(/\\s+/g, " ").trim().toLowerCase();
  assert.equal(new Set(questions.map((question) => normalize(question.q))).size, 1100);

  const twk = questions.filter((question) => question.id.includes("-TWK-"));
  const tiu = questions.filter((question) => question.id.includes("-TIU-"));
  const tkp = questions.filter((question) => question.id.includes("-TKP-"));
  assert.equal(twk.length, 300);
  assert.equal(tiu.length, 350);
  assert.equal(tkp.length, 450);

  for (const question of twk) {
    assert.ok(Number.isInteger(question.a) && question.a >= 0 && question.a < 5, question.id + " answer key");
    const keyedLength = question.o[question.a].length;
    const longestDistractor = Math.max(...question.o.filter((_, index) => index !== question.a).map((option) => option.length));
    assert.ok(keyedLength < longestDistractor, question.id + " must not expose the answer as the uniquely longest option");
  }

  for (const question of tiu) {
    assert.ok(Number.isInteger(question.a) && question.a >= 0 && question.a < 5, question.id + " answer key");
  }

  const calibrated = questions.filter((question) => question.k === "pel" || question.k === "pro" ||
    question.k === "jej" || question.k === "tik" || question.k === "sos");
  assert.equal(calibrated.length, 450);
  for (const question of calibrated) {
    assert.deepEqual([...question.scores].sort((a,b) => a-b), [1,2,3,4,5], question.id + " score ladder");
    for (let index = 0; index < 5; index += 1) {
      const rationale = question.score_rationales?.["ABCDE"[index]];
      assert.ok(typeof rationale === "string" && rationale.startsWith("Skor " + question.scores[index] + " —"),
        question.id + " option " + "ABCDE"[index] + " rationale must match score");
    }
  }

  const correctedAnalogy = questions.find((question) => question.id === "SKD26-SET07-TIU-032");
  assert.ok(correctedAnalogy);
  assert.match(correctedAnalogy.q, /↑ berubah menjadi/);
  assert.equal(correctedAnalogy.o[correctedAnalogy.a], "↘");
  assert.match(correctedAnalogy.p, /135° searah jarum jam/);

  const antiRadicalismCount = questions.filter((question) => question.k === "rad").length;
  assert.equal(antiRadicalismCount, 0, "Batch 02 coverage gap must remain visible until an approved item set is added");
});


test("canonical Hari Bela Negara rationale separates the commemoration date from PDRI chronology", () => {
  const canonical = JSON.parse(read("data/BelajarSKD_QuestionBank_v3_draft.json"));
  const question = canonical.sets.flatMap((set) => set.questions)
    .find((item) => item.id === "SKD26-SET09-TWK-025");
  const runtime = JSON.parse(read("data/bank.json"));
  const compact = runtime.items.find((item) => item.id === question.id);

  assert.equal(question.answer, "B");
  assert.match(question.explanation, /19 Desember 1948/);
  assert.match(question.explanation, /Agresi Militer Belanda II/);
  assert.match(question.explanation, /mandat Presiden Soekarno-Hatta/);
  assert.match(question.option_explanations.B, /tanggal proses pembentukan atau pengumuman PDRI/);
  assert.doesNotMatch(question.option_explanations.B, /mengenang pembentukan PDRI pada 1948/);
  assert.equal(compact.p, question.explanation);
  assert.equal(compact.option_explanations.B, question.option_explanations.B);
});


test("canonical TWK PDRI and Harkitnas wording preserves chronology and a narrow claim", () => {
  const canonical = JSON.parse(read("data/BelajarSKD_QuestionBank_v3_draft.json"));
  const runtime = JSON.parse(read("data/bank.json"));
  const questions = canonical.sets.flatMap((set) => set.questions);
  const pdri = questions.find((item) => item.id === "SKD26-SET05-TWK-014");
  const harkitnas = questions.find((item) => item.id === "SKD26-SET02-TWK-013");
  const runtimePdri = runtime.items.find((item) => item.id === pdri.id);
  const runtimeHarkitnas = runtime.items.find((item) => item.id === harkitnas.id);

  assert.equal(pdri.answer, "B");
  assert.match(pdri.explanation, /mandat.*19 Desember 1948/);
  assert.match(pdri.explanation, /rapat pembentukan PDRI/);
  assert.match(pdri.explanation, /22 Desember 1948/);
  assert.match(pdri.option_explanations.B, /Sjafruddin Prawiranegara/);
  assert.equal(runtimePdri.q, pdri.question);
  assert.equal(runtimePdri.p, pdri.explanation);
  assert.equal(runtimePdri.option_explanations.B, pdri.option_explanations.B);

  assert.equal(harkitnas.answer, "B");
  assert.doesNotMatch(harkitnas.question, /organisasi modern pertama/i);
  assert.match(harkitnas.question, /diperingati sebagai Hari Kebangkitan Nasional/);
  assert.match(harkitnas.explanation, /Budi Utomo.*20 Mei 1908/);
  assert.equal(runtimeHarkitnas.q, harkitnas.question);
  assert.equal(runtimeHarkitnas.p, harkitnas.explanation);
});


test("canonical TWK service requirements, conflict-of-interest scope, and environmental screening match legal text", () => {
  const canonical = JSON.parse(read("data/BelajarSKD_QuestionBank_v3_draft.json"));
  const runtime = JSON.parse(read("data/bank.json"));
  const questions = canonical.sets.flatMap((set) => set.questions);
  const service = questions.find((item) => item.id === "SKD26-SET01-TWK-006");
  const conflict = questions.find((item) => item.id === "SKD26-SET01-TWK-012");
  const environment = questions.find((item) => item.id === "SKD26-SET01-TWK-028");

  assert.equal(service.answer, "B");
  assert.match(service.explanation, /UU 25\/2009 Pasal 4 huruf d/);
  assert.match(service.explanation, /Pasal 19 angka 1/);
  assert.match(service.explanation, /Pasal 21 angka 2/);
  assert.equal(runtime.items.find((item) => item.id === service.id).p, service.explanation);

  assert.equal(conflict.answer, "D");
  assert.match(conflict.question, /^Seorang Pejabat Pemerintahan/);
  assert.match(conflict.explanation, /Pasal 42 ayat \(2\)/);
  assert.match(conflict.explanation, /Pasal 43 ayat \(1\) huruf b/);
  assert.match(conflict.options.find((option) => option.key === "D").text, /dialihkan kepada atasan atau pejabat lain/);
  assert.equal(runtime.items.find((item) => item.id === conflict.id).q, conflict.question);
  assert.equal(runtime.items.find((item) => item.id === conflict.id).p, conflict.explanation);

  assert.equal(environment.answer, "D");
  assert.match(environment.options.find((option) => option.key === "D").text, /AMDAL jika diwajibkan/);
  assert.match(environment.explanation, /Pasal 26 sebagaimana diubah UU 6\/2023/);
  assert.match(environment.explanation, /Pasal 34 mengatur pemenuhan standar UKL-UPL/);
  assert.equal(runtime.items.find((item) => item.id === environment.id).p, environment.explanation);
});


test("TWK border-currency scenario distinguishes local transactions from international-trade exceptions", () => {
  const canonical = JSON.parse(read("data/BelajarSKD_QuestionBank_v3_draft.json"));
  const runtime = JSON.parse(read("data/bank.json"));
  const questions = canonical.sets.flatMap((set) => set.questions);
  const currency = questions.find((item) => item.id === "SKD26-SET02-TWK-017");
  const uncac = questions.find((item) => item.id === "SKD26-SET02-TWK-020");
  const runtimeCurrency = runtime.items.find((item) => item.id === currency.id);
  const runtimeUncac = runtime.items.find((item) => item.id === uncac.id);

  assert.equal(currency.answer, "C");
  assert.match(currency.question, /seluruh transaksi jual-belinya berlangsung di dalam wilayah Indonesia/);
  assert.match(currency.explanation, /pengecualian.*transaksi perdagangan internasional/);
  assert.match(currency.explanation, /PBI 17\/3\/PBI\/2015/);
  assert.match(currency.option_explanations.C, /transaksi jual-beli lokal/);
  assert.equal(runtimeCurrency.q, currency.question);
  assert.equal(runtimeCurrency.p, currency.explanation);
  assert.equal(runtimeCurrency.option_explanations.C, currency.option_explanations.C);

  assert.equal(uncac.answer, "C");
  assert.match(uncac.option_explanations.D, /dicabut dan digantikan oleh UU 20\/2023/);
  assert.equal(runtimeUncac.option_explanations.D, uncac.option_explanations.D);
});


test("TWK gratification reporting deadline remains 30 working days under current KPK guidance", () => {
  const canonical = JSON.parse(read("data/BelajarSKD_QuestionBank_v3_draft.json"));
  const runtime = JSON.parse(read("data/bank.json"));
  const question = canonical.sets.flatMap((set) => set.questions)
    .find((item) => item.id === "SKD26-SET02-TWK-019");
  const compact = runtime.items.find((item) => item.id === question.id);

  assert.equal(question.answer, "A");
  assert.match(question.explanation, /Pasal 12C ayat \(2\)/);
  assert.match(question.explanation, /30 hari kerja/);
  assert.match(question.explanation, /PerKPK 1\/2026/);
  assert.match(question.explanation, /Surat Edaran KPK 2\/2026/);
  assert.equal(compact.p, question.explanation);
});


test("TWK official-language and national-emblem rationales reflect current legal references", () => {
  const canonical = JSON.parse(read("data/BelajarSKD_QuestionBank_v3_draft.json"));
  const runtime = JSON.parse(read("data/bank.json"));
  const questions = canonical.sets.flatMap((set) => set.questions);
  const language = questions.find((item) => item.id === "SKD26-SET08-TWK-018");
  const emblem = questions.find((item) => item.id === "SKD26-SET05-TWK-018");
  const runtimeLanguage = runtime.items.find((item) => item.id === language.id);
  const runtimeEmblem = runtime.items.find((item) => item.id === emblem.id);

  assert.equal(language.answer, "A");
  assert.match(language.question, /komunikasi resmi instansi pemerintah/);
  assert.match(language.explanation, /Perpres 63\/2019 Pasal 28/);
  assert.match(language.explanation, /Pasal 29/);
  assert.match(language.option_explanations.A, /Pasal 28/);
  assert.equal(runtimeLanguage.q, language.question);
  assert.equal(runtimeLanguage.p, language.explanation);
  assert.equal(runtimeLanguage.option_explanations.A, language.option_explanations.A);

  assert.equal(emblem.answer, "D");
  assert.match(emblem.explanation, /UU 24\/2009 Pasal 57 huruf a/);
  assert.match(emblem.explanation, /Pasal 622 ayat \(13\) huruf c UU 1\/2023/);
  assert.match(emblem.explanation, /Pasal 236 KUHP/);
  assert.match(emblem.option_explanations.C, /tidak otomatis membuktikan tindak pidana/);
  const escapeForRuntime = (value) => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;")
    .replaceAll("\\n", "<br>");
  assert.equal(runtimeEmblem.p, escapeForRuntime(emblem.explanation));
  assert.equal(runtimeEmblem.option_explanations.D, emblem.option_explanations.D);
});

test("beta disclosures accompany practice, history, tryout entry and results", () => {
  const section = id => home.split('id="v-' + id + '">')[1].split('</section>')[0];
  assert.match(home, /Bank soal beta[\s\S]*?belum divalidasi oleh ahli independen[\s\S]*?belum dikalibrasi/);
  assert.match(section("latihan"), /Latihan beta[\s\S]*?rubrik editorial/);
  assert.match(section("riwayat"), /Skor TKP beta/);
  const start = app.slice(app.indexOf("function tryout("), app.indexOf("$('#tstart').onclick"));
  const results = app.slice(app.indexOf("function result()"), app.indexOf('id="tnew"'));
  for (const view of [start, results]) {
    assert.match(view, /[Bb]eta/);
    assert.match(view, /rubrik editorial/);
    assert.match(view, /tidak memprediksi kelulusan/);
  }
  const beforePilot = start.split('id="tpilot"')[0];
  assert.match(beforePilot, /Pilot bersifat sukarela/);
  assert.match(beforePilot, /CSV.*perangkat/);
  assert.match(beforePilot, /riwayat akun/);
});
