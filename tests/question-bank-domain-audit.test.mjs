import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = { window: {} };
const source = readFileSync(new URL("../question-bank/batch-02.js", import.meta.url), "utf8");
vm.runInNewContext(source, context, { filename: "batch-02.js" });
const questions = context.window.SKD_BATCH_02.questions;
const byId = (id) => questions.find(question => question.id === id);

test("the five reviewed TWK archetypes map to their actual official competency domains", () => {
  const expectations = {
    "020": ["bhs", "Bahasa Indonesia – Kaidah bahasa dalam komunikasi resmi"],
    "021": ["int", "Integritas – Kejujuran dan amanah"],
    "022": ["int", "Integritas – Akuntabilitas pribadi"],
    "023": ["nas", "Nasionalisme – Kepentingan nasional"],
    "024": ["bel", "Bela Negara – Kesiapsiagaan dan partisipasi warga"]
  };
  for (const [suffix, [key, topic]] of Object.entries(expectations)) {
    const group = questions.filter(question => question.id.endsWith("-TWK-" + suffix));
    assert.equal(group.length, 10);
    for (const question of group) {
      assert.equal(question.k, key, question.id);
      assert.equal(question.topic, topic, question.id);
      assert.equal(question.o.length, 5);
      assert.ok(question.o[question.a].length > 15);
      assert.ok(question.p.length > 80);
    }
  }
});

test("all 40 TIU Analitis items are constraint-analysis questions rather than word analogies", () => {
  const items = questions.filter(question => question.k === "ana");
  assert.equal(items.length, 40);
  for (const question of items) {
    assert.match(question.topic, /Verbal – Analitis/);
    assert.doesNotMatch(question.q, /Tentukan hubungan yang paling sepadan| : /);
    assert.ok(question.q.includes("sebelum") || question.q.includes("syarat") || question.q.includes("meja"));
    assert.ok(question.o.length === 5 && Number.isInteger(question.a));
  }
  assert.equal(items.filter(q => q.id.endsWith("-TIU-024")).length, 10);
  assert.equal(items.filter(q => q.id.endsWith("-TIU-025")).length, 10);
  assert.equal(items.filter(q => q.id.endsWith("-TIU-026")).length, 10);
  assert.equal(items.filter(q => q.id.endsWith("-TIU-027")).length, 10);
});

test("all 40 TIU Penalaran Induktif items present an explicit, reproducible pattern", () => {
  const items = questions.filter(question => question.k === "ind");
  assert.equal(items.length, 40);
  for (const question of items) {
    assert.equal(question.topic, "Verbal – Penalaran Induktif");
    const match = question.q.match(/urutan ([0-9, ]+)\. Jika pola hubungan/);
    assert.ok(match, question.id + " must state an observable numeric pattern");
    const values = match[1].split(",").map(value => Number(value.trim()));
    const suffix = question.id.slice(-3);
    assert.equal(values.length, suffix === "031" ? 6 : 5);
    let expected;
    if (suffix === "028") {
      const diffs = values.slice(1).map((v,i)=>v-values[i]);
      assert.deepEqual(diffs, [diffs[0],diffs[0]*2,diffs[0]*3,diffs[0]*4]);
      expected = values[4] + diffs[0]*5;
    } else if (suffix === "029") {
      assert.ok(values.every((v,i)=>i===0||v===values[i-1]*2));
      expected = values[4]*2;
    } else if (suffix === "030") {
      assert.ok(values.every((v,i)=>i===0||v===values[i-1]*2+1));
      expected = values[4]*2+1;
    } else {
      assert.equal(suffix,"031");
      assert.equal(values[2]-values[0],2);
      assert.equal(values[4]-values[2],2);
      assert.equal(values[3]-values[1],3);
      assert.equal(values[5]-values[3],3);
      expected = values[4]+2;
    }
    assert.equal(Number(question.o[question.a]), expected, question.id);
  }
});

test("all ten figural analogies apply the same transformation to the second arrow", () => {
  const direction=["↑","↗","→","↘","↓","↙","←","↖"];
  const items=questions.filter(question=>question.k==="fan");
  assert.equal(items.length,10);
  for(const question of items){
    assert.equal(question.topic,"Figural – Analogi (transformasi arah)");
    const match=question.q.match(/hubungan gambar: (.) berubah menjadi (.).*perubahan yang sama, (.) berubah menjadi/);
    assert.ok(match,question.id);
    const a=direction.indexOf(match[1]),b=direction.indexOf(match[2]),c=direction.indexOf(match[3]);
    assert.ok(a>=0&&b>=0&&c>=0);
    const delta=(b-a+8)%8;
    const expected=direction[(c+delta)%8];
    assert.equal(question.o[question.a],expected,question.id);
  }
});

test("all ten figural matrices have distinct reasoning patterns and correct keyed cells", () => {
  const items=questions.filter(question=>question.k==="fma");
  assert.equal(items.length,10);
  assert.equal(new Set(items.map(question=>question.p)).size,10);
  const expected=["▲","↑","■■■","□●","↓","●","■■■■■■","↓↗","●○●○","●●●●●"];
  for(let i=0;i<10;i++){
    assert.equal(items[i].o[items[i].a],expected[i],items[i].id);
    assert.match(items[i].q,/<table>/);
    assert.equal(items[i].o.length,5);
  }
});

test("all 30 simple numeric series use valid arithmetic, geometric or alternating-difference rules", () => {
  const items=questions.filter(question=>question.k==="der");
  assert.equal(items.length,30);
  for(const question of items){
    const match=question.q.match(/deret ([0-9, ]+), \.\.\./);
    assert.ok(match,question.id);
    const values=match[1].split(",").map(value=>Number(value.trim()));
    assert.equal(values.length,5);
    const diffs=values.slice(1).map((value,index)=>value-values[index]);
    let expected;
    if(diffs.every(value=>value===diffs[0])) expected=values[4]+diffs[0];
    else if(values.every((value,index)=>index===0||value===values[index-1]*2||value===values[index-1]*3)){
      const ratio=values[1]/values[0];
      assert.ok(values.every((value,index)=>index===0||value===values[index-1]*ratio));
      expected=values[4]*ratio;
    } else {
      assert.equal(diffs[0],diffs[2]);
      assert.equal(diffs[1],diffs[3]);
      expected=values[4]+diffs[0];
    }
    assert.equal(Number(question.o[question.a]),expected,question.id);
  }
});

test("the ten revised conditional syllogisms retain valid modus-tollens wording", () => {
  const items=questions.filter(question=>question.k==="sil"&&question.q.includes("laporan hasil pemeriksaan diterbitkan"));
  assert.equal(items.length,10);
  for(const question of items){
    assert.match(question.q,/Jika suatu .+? telah diperiksa, maka laporan hasil pemeriksaan diterbitkan\. Pada kasus ini laporan hasil pemeriksaan tidak diterbitkan\./);
    assert.match(question.p,/Jika P maka Q; bukan Q; sehingga bukan P\./);
    assert.ok(/belum diperiksa/.test(question.o[question.a]));
  }
});
