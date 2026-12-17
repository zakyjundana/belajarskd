import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const source = JSON.parse(await readFile(new URL("data/BelajarSKD_QuestionBank_v3_draft.json", root), "utf8"));
const compact = JSON.parse(await readFile(new URL("data/bank.json", root), "utf8"));
const questions = source.sets.flatMap((set) => set.questions);
const byId = new Map(questions.map((question) => [question.id, question]));
const itemById = new Map(compact.items.map((item) => [item.id, item]));
const get = (id) => {
  const question = byId.get(id);
  assert.ok(question, "missing source question " + id);
  return question;
};
const compactGet = (id) => {
  const item = itemById.get(id);
  assert.ok(item, "missing compact question " + id);
  return item;
};
const escapeHtml = (value) => String(value)
  .replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;"
  })[character])
  .replace(/\n/g, "<br>");

test("audited bank retains full draft inventory and SME-review status", () => {
  assert.equal(questions.length, 1100);
  assert.equal(questions.filter((question) => question.section === "TWK").length, 300);
  assert.equal(questions.filter((question) => question.section === "TIU").length, 350);
  assert.equal(questions.filter((question) => question.section === "TKP").length, 450);
  assert.equal(source.release_status, "draft_requires_SME_review");
  assert.equal(compact.status, "draft_requires_SME_review");
  // #37 runtime bank carries all 1,100 records (deret/figural as fixed pool items).
  assert.equal(compact.items.length, 1100);
});

test("high-priority TWK corrections are mirrored into the live compact bank without changing keys", () => {
  const expectedKeys = {
    "SKD26-SET01-TWK-006": "B",
    "SKD26-SET01-TWK-010": "D",
    "SKD26-SET01-TWK-013": "E",
    "SKD26-SET01-TWK-015": "A",
    "SKD26-SET01-TWK-027": "C",
    "SKD26-SET02-TWK-002": "C",
    "SKD26-SET02-TWK-017": "C",
    "SKD26-SET05-TWK-018": "D",
    "SKD26-SET06-TWK-020": "E",
    "SKD26-SET06-TWK-025": "B",
    "SKD26-SET07-TWK-019": "B",
    "SKD26-SET08-TWK-019": "E",
    "SKD26-SET08-TWK-026": "B",
    "SKD26-SET10-TWK-020": "D",
    "SKD26-SET03-TWK-016": "B"
  };
  for (const [id, key] of Object.entries(expectedKeys)) {
    const question = get(id);
    const item = compactGet(id);
    assert.equal(question.answer, key, id);
    assert.equal(item.a, "ABCDE".indexOf(key), id);
    assert.equal(item.q, escapeHtml(question.question), id + " compact prompt");
    assert.equal(item.p, escapeHtml(question.explanation), id + " compact rationale");
    const notes = question.option_explanations;
    assert.ok(notes && notes[key].startsWith("Tepat"), id + " A-E note for the key");
    assert.deepEqual(item.option_explanations, notes, id + " compact A-E notes");
    assert.deepEqual(item.o, question.options.map((option) => escapeHtml(option.text)), id + " compact options");
  }
  // Reconciled with #37: #37's later government-source wording is kept where both PRs rewrote the same text.
  assert.match(get("SKD26-SET01-TWK-006").explanation, /UU 25\/2009 Pasal 4 huruf d/);
  assert.match(get("SKD26-SET01-TWK-006").explanation, /Pasal 19 angka 1/);
  assert.match(get("SKD26-SET01-TWK-013").explanation, /PerKPK 1\/2026/);
  assert.match(get("SKD26-SET01-TWK-013").explanation, /30 hari kerja/);
  assert.match(get("SKD26-SET01-TWK-015").options.find((option) => option.key === "A").text, /Selasa, 12 Januari 2027/);
  assert.equal(new Date(Date.UTC(2027, 0, 12)).getUTCDay(), 2);
  assert.match(get("SKD26-SET01-TWK-027").options.find((option) => option.key === "C").text, /uji konsekuensi/);
  assert.match(get("SKD26-SET02-TWK-017").question, /seluruh transaksi jual-belinya berlangsung di dalam wilayah Indonesia/);
  assert.match(get("SKD26-SET02-TWK-017").explanation, /bukan transaksi perdagangan internasional/);
  assert.match(get("SKD26-SET05-TWK-018").question, /merendahkan kehormatan lambang negara/);
  assert.match(get("SKD26-SET06-TWK-025").explanation, /UU 23\/2019/);
  assert.match(get("SKD26-SET08-TWK-019").explanation, /nepotisme/);
  assert.doesNotMatch(get("SKD26-SET08-TWK-019").explanation, /^Kolusi adalah/);
  assert.match(get("SKD26-SET08-TWK-026").explanation, /UU 3\/2025/);
  assert.match(get("SKD26-SET10-TWK-020").explanation, /Pasal 12 huruf e UU Tipikor/);
  // #36's option A for SET01-TWK-015 capitalised "Koordinasi"; #37's lower-case form is the correct key.
  assert.equal(get("SKD26-SET01-TWK-015").options.find((option) => option.key === "A").text, "Rapat koordinasi akan dilaksanakan pada hari Selasa, 12 Januari 2027.");
});

function verifyMonthlyStatements(q) {
  const months = q.question.match(/Januari (\d+), Februari (\d+), dan Maret (\d+)/);
  assert.ok(months, q.id);
  const [jan, feb, mar] = months.slice(1).map(Number);
  const [a, b, c, d, e] = q.options.map(o => o.text);
  assert.equal(a, "Jumlah layanan selalu meningkat setiap bulan");
  const delta = Number(b.match(/^Jumlah layanan Maret (\d+) lebih banyak daripada Januari$/)[1]);
  assert.equal(c, "Jumlah layanan tertinggi terjadi pada Februari");
  const decrease = Number(d.match(/^Penurunan Februari ke Maret sebesar (\d+)%$/)[1]);
  assert.equal(e, "Jumlah layanan Januari dan Maret sama");
  const truth = [
    jan < feb && feb < mar,
    mar - jan === delta,
    feb > Math.max(jan, mar),
    (feb - mar) * 100 === feb * decrease,
    jan === mar
  ];
  assert.deepEqual(q.options.filter((_, i) => truth[i]).map(o => o.key), ["C"]);
  assert.equal(q.answer, "C");
  assert.match(q.option_explanations.B, /160 − 150 = 10/);
  assert.match(q.option_explanations.D, /3,03%/);
  for (const o of q.options) {
    assert.ok(q.option_explanations[o.key].startsWith(o.key === q.answer ? "Tepat:" : "Tidak tepat:"));
  }
  const item = compactGet(q.id);
  assert.equal(item.q, q.question);
  assert.deepEqual(item.o, q.options.map(o => o.text));
  assert.equal(item.a, 2);
  assert.equal(item.p, q.explanation);
  assert.deepEqual(item.option_explanations, q.option_explanations);
}

test("all 190 arithmetic TIU items reproduce the keyed answer", () => {
  const tiu = questions.filter((question) => question.section === "TIU");
  const checked = new Map();
  const numericAnswer = (question) => {
    const option = question.options.find((candidate) => candidate.key === question.answer);
    assert.ok(option, question.id + " key must point to an option");
    const match = String(option.text).match(/-?\d+(?:[,.]\d+)?/);
    assert.ok(match, question.id + " keyed option must contain a numeric result");
    return Number(match[0].replace(",", "."));
  };
  // Independent calculations for the revised rate and ratio scenarios.
  const scenarios = {
    "02-016": ([days, elapsed, numerator, denominator]) =>
      (1 - elapsed / days) / (1 / days + numerator / denominator),
    "02-018": ([both, first]) => 1 / (1 / both - 1 / first),
    "03-016": ([total, first, second, together]) =>
      together + (total - together * (first + second)) / first,
    "03-018": ([total, first, second]) => {
      const cycles = Math.floor(total / (first + second));
      const rest = total % (first + second);
      return 2 * cycles + (rest === 0 ? 0 : rest <= first ? 1 : 2);
    },
    "04-018": ([workers, days, elapsed, extra]) => workers * (days - elapsed) / (workers + extra),
    "07-014": ([a, b, gap]) => (a - b / 2) * gap / (b - a),
    "09-018": ([flow, capacity, drain, initial]) => (capacity - initial) / (flow - drain),
    "10-013": ([a, b, moved, c, d]) => moved * a / (c * (a + b) / (c + d) - a),
    "10-018": ([total, days, done, outage]) => (total - total * done / days) / (days - done - outage)
  };
  for (const question of tiu) {
    if (question.id === "SKD26-SET10-TIU-029") {
      assert.equal(question.topic, "Numerik – Interpretasi data");
      verifyMonthlyStatements(question);
      checked.set(question.topic, (checked.get(question.topic) || 0) + 1);
      continue;
    }
    let expected = null;
    const solve = scenarios[question.id.slice(-10).replace("-TIU-", "-")];
    if (solve) {
      expected = solve(question.question.match(/\d+/g).map(Number));
      assert.equal(question.options.filter(o => Number.parseFloat(o.text) === Math.round(expected)).length, 1, question.id);
    } else if (question.topic === "Numerik – Persentase") {
      const total = question.question.match(/(?:menerima|Dari)\s+(\d+)\s+(?:berkas|permohonan)/i);
      const rate = question.question.match(/(\d+)%\s+(?:berkas|belum lengkap)/i);
      if (total && rate) {
        const amount = Number(total[1]), percentage = Number(rate[1]);
        expected = question.question.includes("belum lengkap")
          ? amount * (100 - percentage) / 100
          : amount * percentage / 100;
      }
    } else if (question.topic === "Numerik – Perbandingan") {
      const match = question.question.match(/Sebanyak\s+(\d+)\s+[\s\S]*?perbandingan\s+(\d+):(\d+)/i);
      if (match) expected = Number(match[1]) * Number(match[2]) / (Number(match[2]) + Number(match[3]));
    } else if (question.topic === "Numerik – Kecepatan kerja") {
      const rates = [...question.question.matchAll(/dalam\s+(\d+)\s+hari/gi)].map((match) => Number(match[1]));
      if (rates.length === 2) expected = 1 / (1 / rates[0] + 1 / rates[1]);
    } else if (question.topic === "Numerik – Interpretasi data") {
      const values = [...question.question.matchAll(/\b(\d+)\b/g)].map((match) => Number(match[1]));
      if (question.question.includes("selisih berkas selesai") && values.length >= 2) expected = values[0] - values[1];
      if (question.question.includes("Berapa total berkas yang selesai") && values.length >= 3) expected = values[0] + values[1] + values[2];
    }
    if (expected !== null) {
      checked.set(question.topic, (checked.get(question.topic) || 0) + 1);
      const actual = numericAnswer(question);
      const wanted = question.topic === "Numerik – Kecepatan kerja" ? Number(expected.toFixed(2)) : expected;
      assert.equal(actual, wanted, question.id + " answer key");
    }
  }
  assert.deepEqual(Object.fromEntries(checked), {
    "Numerik – Persentase": 60,
    "Numerik – Perbandingan": 50,
    "Numerik – Kecepatan kerja": 40,
    "Numerik – Interpretasi data": 40
  });
});

test("gratification reporting channels cite the correct PerKPK 2/2019 deadlines", () => {
  const ids = ["SKD26-SET01-TWK-013", "SKD26-SET06-TWK-020", "SKD26-SET09-TWK-024"];
  for (const id of ids) {
    const explanation = get(id).explanation;
    assert.match(explanation, /PerKPK 2\/2019 Pasal 3 ayat \(1\) huruf a/);
    assert.match(explanation, /10 hari kerja/);
    assert.match(explanation, /30 hari kerja/);
    assert.match(explanation, /PerKPK 1\/2026/);
    assert.match(explanation, /tidak diubah oleh PerKPK 1\/2026|tidak mengubah Pasal 3/);
    assert.equal(compactGet(id).p, escapeHtml(explanation), id + " runtime explanation");
  }
  assert.match(get("SKD26-SET06-TWK-020").explanation, /Pasal 3 ayat \(2\)/);
});

test("TWK anti-violence item distinguishes peaceful discussion from explicit attack", () => {
  const question = get("SKD26-SET02-TWK-030");
  const runtime = compactGet("SKD26-SET02-TWK-030");
  assert.match(question.question, /ajakan menyerang kelompok warga/);
  assert.equal(question.answer, "B");
  assert.match(question.explanation, /Perbedaan pandangan, kritik damai, atau diskusi tentang hubungan Pancasila dan agama tidak otomatis merupakan ancaman/);
  assert.match(question.explanation, /ajakan eksplisit untuk menyerang kelompok warga/);
  assert.match(question.option_explanations.B, /menolak ajakan kekerasan/);
  assert.match(question.option_explanations.E, /doxing/);
  assert.equal(runtime.q, escapeHtml(question.question));
  assert.equal(runtime.p, escapeHtml(question.explanation));
  assert.deepEqual(runtime.option_explanations, question.option_explanations);
});

test("TWK Set 05 historical and constitutional explanations are complete", () => {
  const triad = get("SKD26-SET05-TWK-013");
  assert.match(triad.explanation, /Douwes Dekker/);
  assert.match(triad.explanation, /Tjipto Mangoenkoesoemo/);
  assert.match(triad.explanation, /Soewardi Soerjaningrat/);
  assert.equal(compactGet("SKD26-SET05-TWK-013").p, escapeHtml(triad.explanation));

  const polri = get("SKD26-SET05-TWK-025");
  assert.match(polri.explanation, /melindungi, mengayomi, melayani masyarakat, dan menegakkan hukum/);
  assert.equal(compactGet("SKD26-SET05-TWK-025").p, escapeHtml(polri.explanation));
});

test("TWK Set 06 protects proportionality in KIK, queue fairness, and anti-violence items", () => {
  const kik = get("SKD26-SET06-TWK-016");
  assert.match(kik.explanation, /Kekayaan Intelektual Komunal/);
  assert.match(kik.explanation, /tidak otomatis membuktikan pelanggaran/);
  assert.equal(compactGet("SKD26-SET06-TWK-016").p, escapeHtml(kik.explanation));

  const queue = get("SKD26-SET06-TWK-022");
  assert.match(queue.explanation, /adil dan tidak memberi keistimewaan/);
  assert.equal(compactGet("SKD26-SET06-TWK-022").p, escapeHtml(queue.explanation));

  const armed = get("SKD26-SET06-TWK-029");
  assert.match(armed.question, /menyerang aparat pemerintah/);
  assert.match(armed.explanation, /bukan sekadar perbedaan keyakinan atau kritik/);
  assert.match(armed.option_explanations.B, /kanal resmi yang aman/);
  assert.equal(compactGet("SKD26-SET06-TWK-029").q, escapeHtml(armed.question));
  assert.deepEqual(compactGet("SKD26-SET06-TWK-029").option_explanations, armed.option_explanations);
});

test("TWK Set 07 protects lawful worship rights and distinguishes general discounts from job-related benefits", () => {
  const worship = get("SKD26-SET07-TWK-017");
  assert.equal(worship.answer, "B");
  assert.match(worship.options.find((option) => option.key === "B").text, /menghormati izin yang sah/);
  assert.match(worship.explanation, /penolakan mayoritas tidak menjadi veto/);
  assert.equal(compactGet("SKD26-SET07-TWK-017").o[1], escapeHtml(worship.options.find((option) => option.key === "B").text));

  const discount = get("SKD26-SET07-TWK-024");
  assert.match(discount.explanation, /berlaku umum bagi semua pelanggan/);
  assert.match(discount.explanation, /diskon khusus/);
  assert.equal(compactGet("SKD26-SET07-TWK-024").p, escapeHtml(discount.explanation));
});

test("TWK Set 08 explains AMDAL scope, integrity, and cross-border recruitment risks accurately", () => {
  const amdal = get("SKD26-SET08-TWK-017");
  assert.match(amdal.question, /menurut ketentuan wajib AMDAL/);
  assert.match(amdal.explanation, /jenis, skala, dan dampak kegiatan/);
  assert.match(amdal.explanation, /PP 22\/2021/);
  assert.equal(compactGet("SKD26-SET08-TWK-017").p, escapeHtml(amdal.explanation));

  const integrity = get("SKD26-SET08-TWK-020");
  assert.match(integrity.explanation, /konsistensi antara nilai yang diyakini, ucapan, dan tindakan/);
  assert.doesNotMatch(integrity.explanation, /Whistleblowing system/);
  assert.equal(compactGet("SKD26-SET08-TWK-020").p, escapeHtml(integrity.explanation));

  const recruitment = get("SKD26-SET08-TWK-027");
  assert.match(recruitment.explanation, /dapat menimbulkan risiko/);
  assert.match(recruitment.explanation, /BP2MI, Disnaker/);
  assert.equal(compactGet("SKD26-SET08-TWK-027").p, escapeHtml(recruitment.explanation));
});

test("TWK Set 09 Pancasila naming explanation separates the 1945 speech from the 2016 commemoration", () => {
  const question = get("SKD26-SET09-TWK-005");
  assert.equal(question.answer, "C");
  assert.match(question.explanation, /Soekarno/);
  assert.match(question.explanation, /sidang BPUPKI pada 1 Juni 1945/);
  assert.match(question.explanation, /Keppres Nomor 24 Tahun 2016/);
  assert.equal(compactGet("SKD26-SET09-TWK-005").p, escapeHtml(question.explanation));
});

test("every matrix fits its rule in all eight given cells and exactly one missing-cell option", () => {
  const arrows = [..."↑↗→↘↓↙←↖"];
  const rotate = (symbols, step) => (r, c) => symbols[(c + step * r + 3) % 3];
  const reflect = { "↑": "↓", "↗": "↘", "↙": "↖", "→": "→", "↘": "↗" };
  const arrowPair = (r, c) => {
    const pair = ["↑↗", "↙→", "↘↑"][r];
    if (c === 0) return pair;
    const swapped = [...pair].reverse();
    return c === 1 ? swapped.join("") : swapped.map(a => reflect[a]).join("");
  };
  const dotCell = (r, c) => {
    // A filled circle represents one bit. Combine both axes independently.
    const seed = [[0b0011, 0b0101], [0b0100, 0b1000]];
    const row = i => c === 2 ? seed[i][0] ^ seed[i][1] : seed[i][c];
    const bits = r === 2 ? row(0) ^ row(1) : row(r);
    return [8, 4, 2, 1].map(bit => bits & bit ? "●" : "○").join("");
  };
  const rules = [
    rotate("●▲■", 1),
    (r, c) => arrows[2 * (r + c) % 8],
    (r, c) => "●▲■"[r].repeat(c + 1),
    (r, c) => "○△□"[r] + "■▲●"[c],
    (r, c) => arrows[r + c],
    rotate("●▲■", -1),
    (r, c) => "●▲■"[r].repeat([r + 1, [3, 4, 2][r], (r + 1) * [3, 4, 2][r]][c]),
    arrowPair,
    dotCell,
    (r, c) => "●○"[(r + c) % 2].repeat(r + c + 1)
  ];
  rules.forEach((rule, index) => {
    const id = "SKD26-SET" + String(index + 1).padStart(2, "0") + "-TIU-035";
    const q = get(id);
    assert.equal(new Set(q.options.map(o => o.text)).size, 5, id);
    const grid = q.question.split("\n").slice(1, 4).map(line => line.trim().split(/\s+/));
    for (let r = 0; r < 3; r++) {
      assert.deepEqual(grid[r], [0, 1, 2].map(c => r === 2 && c === 2 ? "?" : rule(r, c)), id);
    }
    assert.deepEqual(q.options.filter(o => o.text === rule(2, 2)).map(o => o.key), [q.answer], id);
  });
});

test("Set 09 matrix distractors distinguish union, equality and one-way changes", () => {
  const q = get("SKD26-SET09-TIU-035");
  const [left, right] = q.question.split("\n")[3].split(/\s+/);
  const compare = predicate => [...left].map((value, i) =>
    predicate(value === "●", right[i] === "●") ? "●" : "○"
  ).join("");
  assert.deepEqual(q.options.map(o => o.text), [
    compare((a, b) => a || b),
    compare((a, b) => a === b),
    compare((a, b) => a !== b),
    compare((a, b) => a && !b),
    compare((a, b) => !a && b)
  ]);
});
