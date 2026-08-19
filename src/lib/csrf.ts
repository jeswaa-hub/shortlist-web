import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

const CSRF_SECRET = process.env.CSRF_SECRET || "shortlist-csrf-fallback-secret-2026-auth";
const CSRF_COOKIE_NAME = "csrf_token";
const CSRF_HEADER_NAME = "x-csrf-token";

/**
 * Generates a cryptographically secure CSRF token
 */
export function generateCsrfToken(): string {
  const randomBytes = crypto.randomBytes(24).toString("hex");
  const timestamp = Date.now().toString(36);
  const signature = crypto
    .createHmac("sha256", CSRF_SECRET)
    .update(`${randomBytes}:${timestamp}`)
    .digest("hex");
  return `${randomBytes}.${timestamp}.${signature}`;
}

/**
 * Validates a signed CSRF token
 */
export function verifyCsrfToken(token: string): boolean {
  if (!token || typeof token !== "string") return false;
  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [randomBytes, timestampStr, providedSignature] = parts;

  // Verify timestamp is within 24 hours
  const timestamp = parseInt(timestampStr, 36);
  const now = Date.now();
  if (isNaN(timestamp) || now - timestamp > 24 * 60 * 60 * 1000 || timestamp > now + 60_000) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac("sha256", CSRF_SECRET)
    .update(`${randomBytes}:${timestampStr}`)
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(providedSignature, "hex"),
      Buffer.from(expectedSignature, "hex")
    );
  } catch {
    return false;
  }
}

/**
 * Validates Origin/Referer header against request Host header to prevent CSRF attacks
 */
export function validateOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  const referer = request.headers.get("referer");
  const host = request.headers.get("host") || request.headers.get("x-forwarded-host");

  if (!host) return true;

  // Check Origin if present
  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== host) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  // Check Referer if Origin is absent
  if (referer) {
    try {
      const refererUrl = new URL(referer);
      if (refererUrl.host !== host) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  // Same-origin safe default if no origin/referer sent on same-site fetch
  return true;
}

/**
 * Complete CSRF validator for API route handlers
 */
export function validateCsrfRequest(request: NextRequest): { valid: boolean; reason?: string } {
  const method = request.method.toUpperCase();

  // Safe HTTP methods do not require CSRF token validation
  if (["GET", "HEAD", "OPTIONS"].includes(method)) {
    return { valid: true };
  }

  // 1. Validate Origin / Referer
  if (!validateOrigin(request)) {
    return { valid: false, reason: "Cross-origin request rejected (Origin/Referer mismatch)" };
  }

  // 2. Validate custom header / token for state-modifying requests if cookie exists
  const cookieToken = request.cookies.get(CSRF_COOKIE_NAME)?.value;
  const headerToken = request.headers.get(CSRF_HEADER_NAME);

  if (cookieToken && headerToken) {
    if (cookieToken !== headerToken || !verifyCsrfToken(headerToken)) {
      return { valid: false, reason: "Invalid CSRF token" };
    }
  }

  return { valid: true };
}
