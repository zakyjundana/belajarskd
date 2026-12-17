import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

// Keep the QA viewer on the integration preview only. Do not ship the draft bank.
if (process.env.CF_PAGES_BRANCH === "codex/skd-pr-integration") {
  const source = "data/BelajarSKD_QuestionBank_v3_draft.json";
  const bank = JSON.parse(readFileSync(source, "utf8"));
  const questions = bank.sets.flatMap(set => set.questions)
    .filter(q => q.section === "TIU" && q.topic.startsWith("Figural"))
    .map(({ id, set, section, number, topic, question, options, answer, explanation }) =>
      ({ id, set, section, number, topic, question, options, answer, explanation }));
  if (questions.length !== 40) throw new Error("Expected 40 figural questions");
  mkdirSync("dist/qa", { recursive: true });
  copyFileSync("qa/figural-preview.html", "dist/qa/figural-preview.html");
  writeFileSync("dist/qa/figural.json", JSON.stringify({ sets: [{ questions }] }));
  const viewer = readFileSync("assets/figural-preview.js", "utf8");
  writeFileSync("dist/assets/figural-preview.js", viewer.replace(source, "qa/figural.json"));
}
