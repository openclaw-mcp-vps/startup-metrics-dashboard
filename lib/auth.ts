import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ACCESS_COOKIE_NAME = "startup_metrics_access";
const ACCESS_TTL_SECONDS = 60 * 60 * 24 * 30;

interface AccessPayload {
  email: string;
  exp: number;
}

function getSigningSecret() {
  return (
    process.env.ACCESS_COOKIE_SECRET ||
    process.env.STRIPE_WEBHOOK_SECRET ||
    "local-dev-change-me"
  );
}

function encode(input: string) {
  return Buffer.from(input, "utf8").toString("base64url");
}

function decode(input: string) {
  return Buffer.from(input, "base64url").toString("utf8");
}

function sign(payloadB64: string) {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(payloadB64)
    .digest("base64url");
}

export function createAccessToken(email: string) {
  const payload: AccessPayload = {
    email: email.trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + ACCESS_TTL_SECONDS,
  };

  const payloadB64 = encode(JSON.stringify(payload));
  const signature = sign(payloadB64);

  return `${payloadB64}.${signature}`;
}

export function verifyAccessToken(token?: string | null) {
  if (!token) {
    return null;
  }

  const [payloadB64, signature] = token.split(".");

  if (!payloadB64 || !signature) {
    return null;
  }

  if (sign(payloadB64) !== signature) {
    return null;
  }

  try {
    const payload = JSON.parse(decode(payloadB64)) as AccessPayload;

    if (!payload.email || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export function buildAccessCookie(email: string) {
  const token = createAccessToken(email);

  return {
    name: ACCESS_COOKIE_NAME,
    value: token,
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: ACCESS_TTL_SECONDS,
    },
  };
}

export function getAccessFromRequest(req: NextRequest) {
  const token = req.cookies.get(ACCESS_COOKIE_NAME)?.value;
  return verifyAccessToken(token);
}

export async function getAccessFromServerCookies() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ACCESS_COOKIE_NAME)?.value;
  return verifyAccessToken(token);
}
