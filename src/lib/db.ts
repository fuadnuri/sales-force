import "server-only";

import { Pool } from "pg";

const globalForDatabase = globalThis as typeof globalThis & {
  temerPostgresPool?: Pool;
};

function createPool(): Pool {
  const { PGHOST, PGPORT, PGDATABASE, PGUSER, PGPASSWORD } = process.env;
  if (!PGHOST || !PGDATABASE || !PGUSER || !PGPASSWORD) {
    throw new Error("PostgreSQL is not configured. Set PGHOST, PGDATABASE, PGUSER and PGPASSWORD.");
  }

  const port = Number(PGPORT || "5432");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PGPORT must be a valid TCP port.");
  }

  return new Pool({
    host: PGHOST,
    port,
    database: PGDATABASE,
    user: PGUSER,
    password: PGPASSWORD,
    max: 10,
    connectionTimeoutMillis: 5000,
    idleTimeoutMillis: 30000,
  });
}

export function getDatabasePool(): Pool {
  const existing = globalForDatabase.temerPostgresPool;
  if (existing) return existing;

  const pool = createPool();
  if (process.env.NODE_ENV !== "production") {
    globalForDatabase.temerPostgresPool = pool;
  }
  return pool;
}
