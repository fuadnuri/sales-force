import { existsSync } from "node:fs";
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

try {
  await ensureCmsDatabase();
  console.info("CMS database is ready.");
} catch (error) {
  console.error("Database setup failed.", error);
  process.exitCode = 1;
}
