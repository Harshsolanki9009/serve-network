import crypto from "node:crypto";

export function hashOrderAccessToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function generateOrderAccessToken(): {
  rawToken: string;
  tokenHash: string;
} {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashOrderAccessToken(rawToken);
  return { rawToken, tokenHash };
}

export function verifyOrderAccessToken(
  rawToken: string | undefined | null,
  expectedHash: string | undefined | null
): boolean {
  if (!rawToken || !expectedHash) return false;
  const actualHash = hashOrderAccessToken(rawToken);
  const actualBuf = Buffer.from(actualHash, "hex");
  const expectedBuf = Buffer.from(expectedHash, "hex");
  if (actualBuf.length === 0 || actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}
