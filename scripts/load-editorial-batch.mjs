import { readFileSync } from "node:fs";
import vm from "node:vm";

const root = new URL("../", import.meta.url);
const readText = (path) => readFileSync(new URL(path, root), "utf8");

export function loadEditorialBatch02() {
  const context = { window: {} };
  const paths = [
    "question-bank/batch-02.js",
    "question-bank/batch-02-editorial-explanations.js",
    "question-bank/batch-02-objective-option-explanations.js",
    "question-bank/batch-02-tkp-calibration.js",
    "question-bank/batch-02-tkp-calibration-rest.js"
  ];
  for (const path of paths) {
    vm.runInNewContext(readText(path), context, { filename: path });
  }
  return context.window.SKD_BATCH_02?.questions ?? [];
}
