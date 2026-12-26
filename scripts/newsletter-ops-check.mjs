// Read-only newsletter configuration preflight. It prints only boolean flags
// and warnings: secret values are never displayed, logged or sent anywhere.
//
// Usage:
//   node scripts/newsletter-ops-check.mjs                 # inspect process.env
//   node scripts/newsletter-ops-check.mjs --env-file FILE # inspect a KEY=VALUE file
import { readFileSync } from "node:fs";
import { evaluateNewsletterConfig, parseEnvText } from "../functions/_lib/newsletter-config.js";

const args = process.argv.slice(2);
let env = process.env;
let source = "process.env";

const fileIndex = args.indexOf("--env-file");
if (fileIndex >= 0) {
  const file = args[fileIndex + 1];
  if (!file) {
    console.error("--env-file membutuhkan path file.");
    process.exit(2);
  }
  env = parseEnvText(readFileSync(file, "utf8"));
  source = file;
}

const result = evaluateNewsletterConfig(env);
console.log("Newsletter config preflight (" + source + ")");
console.log("Locks:");
for (const [key, value] of Object.entries(result.summary)) {
  console.log("  " + key.padEnd(26) + " " + value);
}
if (result.warnings.length) {
  console.log("Warnings:");
  for (const warning of result.warnings) console.log("  - " + warning);
}
if (result.errors.length) {
  console.log("Errors:");
  for (const error of result.errors) console.log("  - " + error);
}
console.log(result.ok ? "OK" : "FAILED");
process.exitCode = result.ok ? 0 : 1;
