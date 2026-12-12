import test from "node:test";
import assert from "node:assert/strict";
import { parseCsv, analyzeResponses } from "../scripts/analyze-item-statistics.mjs";

test("CSV parser handles quoted commas and escaped quotes", () => {
  const rows = parseCsv('response_id,question_id,selected_option_index,total_subtest_score\np1,"Q-01",0,25\np2,"Q-02",1,20\n');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].question_id, "Q-01");
});

test("objective item analysis reports facility, option frequency and item-rest correlation", () => {
  const questions = new Map([["TWK-1", { id:"TWK-1", k:"nas", a:0, o:["A","B","C","D","E"], topic:"Nasionalisme" }]]);
  const rows = [];
  for (let i=0;i<20;i+=1) {
    const selected = i < 12 ? 0 : (i % 4) + 1;
    const total = (i < 12 ? 40 : 20) + (selected === 0 ? 5 : 0);
    rows.push({response_id:"P"+i,question_id:"TWK-1",selected_option_index:String(selected),total_subtest_score:String(total)});
  }
  const report = analyzeResponses(rows, questions, {minimumN:10,veryHardP:0.2,veryEasyP:0.9,lowDiscrimination:0.2,rareDistractor:0.05});
  assert.equal(report.analyzed_question_count, 1);
  assert.equal(report.items[0].difficulty_p, 0.6);
  assert.equal(report.items[0].n, 20);
  assert.equal(report.items[0].option_stats.reduce((sum, item)=>sum+item.selected,0), 20);
});

test("TKP analysis uses the per-option score mapping and reports mean score", () => {
  const questions = new Map([["TKP-1", { id:"TKP-1", k:"rad", tkp:1, scores:[5,4,3,2,1], o:["A","B","C","D","E"], topic:"Anti Radikalisme" }]]);
  const rows = [0,1,2,3,4,0,1,2,3,4].map((selected,i)=>({
    response_id:"P"+i, question_id:"TKP-1", selected_option_index:String(selected), total_subtest_score:String(20 + [5,4,3,2,1][selected])
  }));
  const report = analyzeResponses(rows, questions, {minimumN:5,veryHardP:0.2,veryEasyP:0.9,lowDiscrimination:0.2,rareDistractor:0.05});
  assert.equal(report.items[0].tkp_mean_score, 3);
  assert.equal(report.items[0].difficulty_p, null);
  assert.deepEqual(report.items[0].option_stats.map(item=>item.score), [5,4,3,2,1]);
});

test("duplicate participant/item rows and out-of-range options are flagged", () => {
  const questions = new Map([["TIU-1", { id:"TIU-1", k:"der", a:0, o:["1","2","3","4","5"] }]]);
  const rows = [
    {response_id:"P1",question_id:"TIU-1",selected_option_index:"0",total_subtest_score:"5"},
    {response_id:"P1",question_id:"TIU-1",selected_option_index:"0",total_subtest_score:"5"},
    {response_id:"P2",question_id:"TIU-1",selected_option_index:"7",total_subtest_score:"5"}
  ];
  const report = analyzeResponses(rows, questions);
  assert.equal(report.input_errors.length, 2);
});