export function hasTrustedOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    const expectedOrigin = process.env.APP_ORIGIN || (
      process.env.NODE_ENV === "production" ? "" : new URL(request.url).origin
    );
    return Boolean(expectedOrigin) && new URL(origin).origin === new URL(expectedOrigin).origin;
  } catch {
    return false;
  }
}
