import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

export type YouTubeSession = {
  accessToken: string;
  refreshToken?: string;
  expiresAt: number;
  channel: {
    id: string;
    title: string;
    subscriberCount: string;
  };
};

function getKey() {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not configured");
  return createHash("sha256").update(secret).digest();
}

export function encryptSession(session: YouTubeSession) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(session), "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();
  return Buffer.concat([iv, authTag, encrypted]).toString("base64url");
}

export function decryptSession(value: string | undefined): YouTubeSession | null {
  if (!value) return null;

  try {
    const payload = Buffer.from(value, "base64url");
    const iv = payload.subarray(0, 12);
    const authTag = payload.subarray(12, 28);
    const encrypted = payload.subarray(28);
    const decipher = createDecipheriv("aes-256-gcm", getKey(), iv);
    decipher.setAuthTag(authTag);
    const decrypted = Buffer.concat([decipher.update(encrypted), decipher.final()]);
    return JSON.parse(decrypted.toString("utf8")) as YouTubeSession;
  } catch {
    return null;
  }
}
