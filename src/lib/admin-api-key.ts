import { timingSafeEqual } from "node:crypto";

export function hasValidAdminApiKey(request: { headers: Headers }): boolean {
  const expectedKey = process.env.DELVIA_ADMIN_API_KEY;
  const providedKey = request.headers.get("x-api-key");
  if (!expectedKey || !providedKey) return false;

  const expected = Buffer.from(expectedKey, "utf8");
  const provided = Buffer.from(providedKey, "utf8");
  return expected.length === provided.length && timingSafeEqual(expected, provided);
}
