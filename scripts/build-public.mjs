import { copyFileSync, lstatSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = join(root, "dist");
const files = new Set([
  "index.html", "account.html", "donate.html", "404.html", "favicon.svg",
  "_headers", "_routes.json", "sitemap.xml", "data/bank.json",
  "blog/index.html", "blog/feed.xml"
]);

// Only ship runtime scripts referenced by the pages, never editorial files.
for (const page of ["index.html", "account.html", "donate.html", "404.html"]) {
  const html = readFileSync(join(root, page), "utf8");
  for (const [, src] of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)) {
    if (!/^\/(assets|question-bank)\/[\w.-]+\.js$/.test(src)) {
      throw new Error("Review script before publishing: " + src);
    }
    files.add(src.slice(1));
  }
}
for (const entry of readdirSync(join(root, "blog"), { withFileTypes: true })) {
  if (entry.isDirectory() && /^[a-z0-9-]+$/.test(entry.name)) {
    files.add("blog/" + entry.name + "/index.html");
  }
}

rmSync(output, { recursive: true, force: true });
for (const file of files) {
  let src = root;
  for (const part of file.split("/")) {
    src = join(src, part);
    if (lstatSync(src).isSymbolicLink()) throw new Error("Unexpected symlink: " + file);
  }
  const target = join(output, file);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(src, target);
}
console.log("Published %d files to dist", files.size);
