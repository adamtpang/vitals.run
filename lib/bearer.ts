import { timingSafeEqual } from "node:crypto";

/** True only for an Authorization: Bearer header equal to the secret. A missing secret never matches. */
export function bearerMatches(request: Request, secret: string | undefined): boolean {
  const header = request.headers.get("authorization") ?? "";
  if (!secret || !header.startsWith("Bearer ")) return false;
  const given = Buffer.from(header.slice(7));
  const want = Buffer.from(secret);
  return given.length === want.length && timingSafeEqual(given, want);
}
