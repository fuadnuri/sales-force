import { existsSync } from "node:fs";
import { readdir, readFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { Pool } from "pg";

if (existsSync(".env")) process.loadEnvFile?.(".env");

// The CMS keeps its tables in a second database, which Postgres does not create for us.
async function ensureCmsDatabase() {
  const name = process.env.PAYLOAD_DATABASE || `${process.env.PGDATABASE || "temer_properties"}_payload`;
  const admin = new Pool();
  try {
    const existing = await admin.query("SELECT 1 FROM pg_database WHERE datname = $1", [name]);
    if (!existing.rowCount) {
      await admin.query(`CREATE DATABASE "${name.replaceAll('"', '""')}"`);
      console.info(`Created database ${name}`);
    }
  } finally {
    await admin.end();
  }
}

await ensureCmsDatabase();

const pool = new Pool();
const migrationsDirectory = join(dirname(fileURLToPath(import.meta.url)), "..", "migrations");
const client = await pool.connect();

try {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      migration_name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await client.query("SELECT pg_advisory_lock(7215042026)");

  const migrationNames = (await readdir(migrationsDirectory))
    .filter((name) => /^\d+_[a-z0-9_]+\.sql$/.test(name))
    .sort();

  for (const migrationName of migrationNames) {
    const alreadyApplied = await client.query(
      "SELECT 1 FROM schema_migrations WHERE migration_name = $1",
      [migrationName],
    );
    if (alreadyApplied.rowCount) continue;

    await client.query("BEGIN");
    try {
      const sql = await readFile(join(migrationsDirectory, migrationName), "utf8");
      await client.query(sql);
      await client.query("INSERT INTO schema_migrations (migration_name) VALUES ($1)", [migrationName]);
      await client.query("COMMIT");
      console.info(`Applied ${migrationName}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }
} catch (error) {
  console.error("Database migration failed.", error);
  process.exitCode = 1;
} finally {
  try {
    await client.query("SELECT pg_advisory_unlock(7215042026)");
  } finally {
    client.release();
    await pool.end();
  }
}
