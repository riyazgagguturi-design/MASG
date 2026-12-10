import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import pg from "pg";

const directory = new URL("../db/migrations/", import.meta.url);
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const connection = await pool.connect();
try {
  await connection.query("BEGIN");
  await connection.query("SELECT pg_advisory_xact_lock(9475102)");
  await connection.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  const entries = await connection.query("SELECT name FROM schema_migrations");
  const applied = new Set(entries.rows.map(({ name }) => name));
  const files = (await readdir(directory)).filter((name) => /^\d+_[a-z_]+\.sql$/.test(name)).sort();
  for (const name of files) {
    if (applied.has(name)) continue;
    await connection.query(await readFile(fileURLToPath(new URL(name, directory)), "utf8"));
    await connection.query("INSERT INTO schema_migrations (name) VALUES ($1)", [name]);
    console.log(`Applied ${name}`);
  }
  await connection.query("COMMIT");
} catch (error) {
  await connection.query("ROLLBACK").catch(() => {});
  throw error;
} finally {
  connection.release();
  await pool.end();
}
