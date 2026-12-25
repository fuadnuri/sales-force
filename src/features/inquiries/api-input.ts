export class ApiInputError extends Error {
  constructor(
    message: string,
    readonly status: number = 400,
  ) {
    super(message);
  }
}

export async function readJsonObject(request: Request, maxBytes = 16_384): Promise<Record<string, unknown>> {
  const declaredLength = Number(request.headers.get("content-length") || "0");
  if (declaredLength > maxBytes) throw new ApiInputError("Request body is too large.", 413);

  const reader = request.body?.getReader();
  if (!reader) throw new ApiInputError("Request body is required.");
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new ApiInputError("Request body is too large.", 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  const text = new TextDecoder().decode(bytes);
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new ApiInputError("Request body must be valid JSON.");
  }

  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    throw new ApiInputError("Request body must be a JSON object.");
  }
  return value as Record<string, unknown>;
}

export function boundedString(
  value: unknown,
  field: string,
  minimum: number,
  maximum: number,
): string {
  if (typeof value !== "string") throw new ApiInputError(`${field} is required.`);
  const normalized = value.trim();
  if (normalized.length < minimum || normalized.length > maximum) {
    throw new ApiInputError(`${field} must be between ${minimum} and ${maximum} characters.`);
  }
  return normalized;
}

export function optionalEmail(value: unknown, required: boolean): string | null {
  if (typeof value !== "string") {
    if (required) throw new ApiInputError("A valid email is required for the selected contact method.");
    return null;
  }
  const email = value.trim().toLowerCase();
  if (!email && !required) return null;
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiInputError("A valid email is required for the selected contact method.");
  }
  return email;
}

export function validPhone(value: unknown): string {
  const phone = boundedString(value, "Phone number", 8, 20);
  if (!/^\+?[0-9](?:[0-9\s()-]{5,18})[0-9]$/.test(phone)) {
    throw new ApiInputError("Enter a valid phone number.");
  }
  return phone;
}

export function safeUtmValue(value: string | null): string | null {
  if (!value) return null;
  const normalized = value.trim();
  if (!normalized || normalized.length > 100 || /[\u0000-\u001f\u007f]/.test(normalized)) return null;
  return normalized;
}
