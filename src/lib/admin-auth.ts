import "server-only";

import { createHash, createHmac, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { getDatabasePool } from "@/lib/db";
import { verifyPassword } from "@/lib/password";

const sessionCookieName = "temer_admin_session";
const sessionDurationSeconds = 60 * 60 * 8;
const dummyPasswordHash = `scrypt$${"0".repeat(32)}$${"0".repeat(128)}`;

export interface AdminUser {
  id: string;
  email: string;
}

function sessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 bytes.");
  }
  return secret;
}

function digestToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function hashLoginEmail(email: string): string {
  return createHmac("sha256", sessionSecret()).update(email).digest("hex");
}

export async function failedLoginCount(email: string): Promise<number> {
  const emailHash = hashLoginEmail(email);
  const result = await getDatabasePool().query<{ count: string }>(
    `SELECT COUNT(*)::text AS count
     FROM admin_login_attempts
     WHERE email_hash = $1 AND attempted_at > NOW() - INTERVAL '15 minutes'`,
    [emailHash],
  );
  return Number(result.rows[0]?.count || "0");
}

export async function recordFailedLogin(email: string): Promise<void> {
  const emailHash = hashLoginEmail(email);
  await getDatabasePool().query(
    "INSERT INTO admin_login_attempts (email_hash) VALUES ($1)",
    [emailHash],
  );
  await getDatabasePool().query(
    "DELETE FROM admin_login_attempts WHERE attempted_at < NOW() - INTERVAL '1 day'",
  );
}

export async function clearFailedLogins(email: string): Promise<void> {
  await getDatabasePool().query(
    "DELETE FROM admin_login_attempts WHERE email_hash = $1",
    [hashLoginEmail(email)],
  );
}

export async function createAdminSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  await getDatabasePool().query(
    `INSERT INTO admin_sessions (token_hash, user_id, expires_at)
     VALUES ($1, $2, NOW() + ($3 * INTERVAL '1 second'))`,
    [digestToken(token), userId, sessionDurationSeconds],
  );

  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: sessionDurationSeconds,
  });
}

export async function currentAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  if (!token || token.length > 128) return null;

  const result = await getDatabasePool().query<AdminUser>(
    `SELECT u.id, u.email
     FROM admin_sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()`,
    [digestToken(token)],
  );
  if (!result.rows[0]) return null;

  await getDatabasePool().query(
    "UPDATE admin_sessions SET last_seen_at = NOW() WHERE token_hash = $1",
    [digestToken(token)],
  );
  return result.rows[0];
}

export async function revokeCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;
  if (token && token.length <= 128) {
    await getDatabasePool().query("DELETE FROM admin_sessions WHERE token_hash = $1", [digestToken(token)]);
  }
  cookieStore.set(sessionCookieName, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 0,
  });
}

export async function findAdminByEmail(email: string): Promise<{ id: string; email: string; password_hash: string } | null> {
  const result = await getDatabasePool().query<{ id: string; email: string; password_hash: string }>(
    `SELECT id, email, password_hash
     FROM users
     WHERE role = 'admin' AND LOWER(email) = $1
     LIMIT 1`,
    [email],
  );
  return result.rows[0] ?? null;
}

export function passwordMatches(password: string, passwordHash: string | null): boolean {
  return verifyPassword(password, passwordHash ?? dummyPasswordHash);
}

export function hasTrustedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const expectedOrigin = process.env.APP_ORIGIN || (
      process.env.NODE_ENV === "production" ? "" : new URL(request.url).origin
    );
    if (!expectedOrigin) return false;
    return new URL(origin).origin === new URL(expectedOrigin).origin;
  } catch {
    return false;
  }
}

