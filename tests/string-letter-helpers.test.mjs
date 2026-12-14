import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// `L` is the string "ABCDE" in assets/app.js. Array methods on it throw at runtime:
// L.every broke the bank v3 import and L.map broke the tryout result page for generator items.
test("app.js never calls array-only methods directly on the option-letter string L", async () => {
  const source = await readFile(new URL("../assets/app.js", import.meta.url), "utf8");
  assert.match(source, /const L='ABCDE';/);
  const misuse = source.match(/(?<![A-Za-z0-9_$.])L\.(map|every|some|filter|forEach|reduce|find|findIndex|flatMap)\(/g) || [];
  assert.deepEqual(misuse, []);
});
