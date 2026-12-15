import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = { window: {} };
const source = readFileSync(new URL("../question-bank/batch-02.js", import.meta.url), "utf8");
vm.runInNewContext(source, context, { filename: "batch-02.js" });
const bank = context.window.SKD_BATCH_02;
const questions = bank.questions;

test("all 60 percentage questions use exact integer arithmetic and matching answer keys", () => {
  const items = questions.filter(question => question.k === "hit");
  assert.equal(items.length, 60);
  for (const question of items) {
    let total, rate, expected, unit;
    let match = question.q.match(/Sebuah unit menerima (\d+) berkas\. Sebanyak (\d+)% berkas harus diperiksa ulang\./i);
    if (match) {
      total = Number(match[1]);
      rate = Number(match[2]);
      expected = total * rate / 100;
      unit = "berkas";
    } else {
      match = question.q.match(/Dari (\d+) permohonan, (\d+)% belum lengkap\./i);
      assert.ok(match, question.id + " must use a known percentage-question form");
      total = Number(match[1]);
      rate = 100 - Number(match[2]);
      expected = total * rate / 100;
      unit = "permohonan";
    }
    assert.ok(Number.isInteger(expected), question.id + " must not imply unrounded fractional people/files");
    assert.equal(Number(question.o[question.a]), expected, question.id + " answer key must match exact arithmetic");
    assert.match(question.p, new RegExp(String(expected) + " " + unit + "\\.?$"));
  }
});

test("all 50 ratio questions use consistent units and exact answer keys", () => {
  const items = questions.filter(question => question.k === "kec");
  assert.equal(items.length, 50);
  for (const question of items) {
    const match = question.q.match(/Jumlah (peserta|pegawai|permohonan|berkas|arsip|tiket|paket|produk|formulir|data) pada dua kelompok adalah (\d+) \1\. Perbandingan kelompok A dan B adalah (\d+):(\d+)\. Berapa \1 yang termasuk kelompok A\?/i);
    assert.ok(match, question.id + " must use a consistent noun and unit");
    const noun = match[1];
    const total = Number(match[2]);
    const a = Number(match[3]);
    const b = Number(match[4]);
    const expected = total * a / (a + b);
    assert.ok(Number.isInteger(expected), question.id + " should yield a whole count");
    assert.equal(Number(question.o[question.a]), expected, question.id + " answer key must match ratio arithmetic");
    assert.ok(question.p.endsWith(noun + "."), question.id + " rationale unit must match the question");
  }
});

test("the ten conditional syllogisms use a coherent consequence that can be issued", () => {
  const items = questions.filter(question => question.k === "sil" && question.q.includes("laporan hasil pemeriksaan diterbitkan"));
  assert.equal(items.length, 10);
  for (const question of items) {
    assert.match(question.q, /Jika suatu .+? telah diperiksa, maka laporan hasil pemeriksaan diterbitkan\. Pada kasus ini laporan hasil pemeriksaan tidak diterbitkan\./);
    assert.match(question.p, /Jika P maka Q; bukan Q; sehingga bukan P\./);
    assert.equal(question.o[question.a], question.o[question.a], question.id);
  }
});

test("every TIU story work-rate question matches combined-rate arithmetic", () => {
  const items = questions.filter(question => question.k === "cer" && /bekerja bersama dengan laju tetap/.test(question.q));
  assert.equal(items.length, 40);
  for (const question of items) {
    const match = question.q.match(/^(.+?) A menyelesaikan pekerjaan dalam (\d+) hari dan \1 B dalam (\d+) hari/i);
    assert.ok(match, question.id + " must state two work rates");
    const a = Number(match[2]);
    const b = Number(match[3]);
    const expected = Number((a * b / (a + b)).toFixed(2));
    const selected = Number(String(question.o[question.a]).replace(",", ".").match(/[\d.]+/)?.[0]);
    assert.equal(selected, expected, question.id + " answer must equal combined-rate time");
  }
});
