// Authentication helpers: password hashing (scrypt) and signed session cookies
import crypto from "crypto";
import { NextResponse } from "next/server";

const SESSION_SECONDS = 7 * 24 * 60 * 60;

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value || value.length < 16) {
    throw new Error("AUTH_SECRET is not configured");
  }
  return value;
}

function sign(value) {
  return crypto.createHmac("sha256", secret()).update(value).digest("base64url");
}

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function isLegacyHash(stored) {
  return typeof stored !== "string" || !stored.startsWith("scrypt$");
}

export function verifyPassword(password, stored) {
  if (typeof stored !== "string") return false;
  if (isLegacyHash(stored)) {
    // Accounts created before hashing was added still hold the plain value
    const a = Buffer.from(password);
    const b = Buffer.from(stored);
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  const [, salt, hash] = stored.split("$");
  const expected = Buffer.from(hash, "hex");
  const actual = crypto.scryptSync(password, salt, expected.length);
  return crypto.timingSafeEqual(expected, actual);
}

export function sessionCookie(user) {
  const payload = Buffer.from(
    JSON.stringify({
      id: user.id,
      is_admin: user.is_admin === 1 ? 1 : 0,
      exp: Date.now() + SESSION_SECONDS * 1000,
    })
  ).toString("base64url");
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `session=${payload}.${sign(payload)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_SECONDS}${secure}`;
}

export function clearCookie() {
  return "session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0";
}

export function getSession(request) {
  const cookies = (request.headers.get("cookie") || "").split(";");
  const entry = cookies.map((c) => c.trim()).find((c) => c.startsWith("session="));
  if (!entry) return null;
  const [payload, signature] = entry.slice("session=".length).split(".");
  if (!payload || !signature) return null;
  const expected = Buffer.from(sign(payload));
  const received = Buffer.from(signature);
  if (expected.length !== received.length || !crypto.timingSafeEqual(expected, received)) {
    return null;
  }
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return data.exp > Date.now() ? data : null;
  } catch {
    return null;
  }
}

// Usage: const { session, error } = check(request, { admin: true });
//        if (error) return error;
// Options: admin -> admins only; userId -> that user or an admin; none -> any logged-in user
export function check(request, { admin = false, userId = null } = {}) {
  const session = getSession(request);
  if (!session) {
    return { error: NextResponse.json({ message: "Login required" }, { status: 401 }) };
  }
  if (admin && session.is_admin !== 1) {
    return { error: NextResponse.json({ message: "Admin only" }, { status: 403 }) };
  }
  if (userId !== null && session.is_admin !== 1 && session.id !== Number(userId)) {
    return { error: NextResponse.json({ message: "Not allowed" }, { status: 403 }) };
  }
  return { session };
}
