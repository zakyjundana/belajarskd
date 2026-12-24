import { DatabaseSync } from "node:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const MIGRATIONS = fileURLToPath(new URL("../migrations/", import.meta.url));

export function migrationFiles() {
  return readdirSync(MIGRATIONS).filter((name) => /^\d{4}_[a-z0-9_]+\.sql$/i.test(name)).sort();
}

export function applyMigrations(db, files) {
  for (const file of files) db.exec(readFileSync(MIGRATIONS + file, "utf8"));
}

// Minimal D1-compatible wrapper over a local SQLite database (node:sqlite) so
// newsletter tests run the real migrations and real SQL instead of a mock.
// `migrations` is optional: by default every migration is applied in order.
export function createLocalD1({ migrate = true, migrations = null } = {}) {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON;");

  if (migrate) {
    const all = migrationFiles();
    const selected = migrations ? all.filter((name) => migrations.some((entry) => name.startsWith(String(entry).padStart(4, "0")))) : all;
    applyMigrations(db, selected);
  }

  function statement(sql) {
    const runner = db.prepare(sql);
    let params = [];
    const bound = {
      bind(...values) { params = values; return bound; },
      async first() { const row = runner.get(...params); return row === undefined ? null : { ...row }; },
      async all() { return { results: runner.all(...params).map((row) => ({ ...row })) }; },
      async run() {
        const result = runner.run(...params);
        return { meta: { changes: Number(result.changes || 0) } };
      }
    };
    return bound;
  }

  return {
    db,
    prepare: statement,
    async batch(statements) {
      db.exec("BEGIN");
      try {
        const results = [];
        for (const item of statements) results.push(await item.run());
        db.exec("COMMIT");
        return results;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    async exec(sql) { db.exec(sql); return { count: 0 }; }
  };
}

export function insertUser(db, { id, email, displayName = "Peserta", verified = true }) {
  db.prepare("INSERT INTO users (id, email, display_name, email_verified_at) VALUES (?, ?, ?, ?)")
    .run(id, email, displayName, verified ? new Date().toISOString() : null);
}
