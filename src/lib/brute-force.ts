// Brute force protection for login attempts

interface LoginAttempt {
  count: number;
  firstAttempt: number;
  lastAttempt: number;
  lockedUntil?: number;
}

const loginAttempts = new Map<string, LoginAttempt>();

// Configuration
const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes
const WINDOW_DURATION = 15 * 60 * 1000; // 15 minutes

// Clean up expired entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of loginAttempts.entries()) {
    if (entry.lockedUntil && now > entry.lockedUntil) {
      loginAttempts.delete(key);
    } else if (now - entry.firstAttempt > WINDOW_DURATION) {
      loginAttempts.delete(key);
    }
  }
}, 60_000);

/**
 * Check if a login attempt is allowed
 */
export function checkLoginAttempt(
  identifier: string
): { allowed: boolean; remainingAttempts: number; lockedUntil?: number } {
  const now = Date.now();
  const entry = loginAttempts.get(identifier);

  if (!entry) {
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  // Check if currently locked
  if (entry.lockedUntil && now < entry.lockedUntil) {
    return {
      allowed: false,
      remainingAttempts: 0,
      lockedUntil: entry.lockedUntil,
    };
  }

  // Check if window has expired
  if (now - entry.firstAttempt > WINDOW_DURATION) {
    loginAttempts.delete(identifier);
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS };
  }

  // Check if too many attempts
  if (entry.count >= MAX_ATTEMPTS) {
    entry.lockedUntil = now + LOCKOUT_DURATION;
    loginAttempts.set(identifier, entry);
    return {
      allowed: false,
      remainingAttempts: 0,
      lockedUntil: entry.lockedUntil,
    };
  }

  return {
    allowed: true,
    remainingAttempts: MAX_ATTEMPTS - entry.count,
  };
}

/**
 * Record a failed login attempt
 */
export function recordFailedLogin(identifier: string): void {
  const now = Date.now();
  const entry = loginAttempts.get(identifier);

  if (!entry || now - entry.firstAttempt > WINDOW_DURATION) {
    loginAttempts.set(identifier, {
      count: 1,
      firstAttempt: now,
      lastAttempt: now,
    });
  } else {
    entry.count++;
    entry.lastAttempt = now;
    loginAttempts.set(identifier, entry);
  }
}

/**
 * Record a successful login (clear attempts)
 */
export function recordSuccessfulLogin(identifier: string): void {
  loginAttempts.delete(identifier);
}

/**
 * Get remaining attempts for an identifier
 */
export function getRemainingAttempts(identifier: string): number {
  const entry = loginAttempts.get(identifier);
  if (!entry) return MAX_ATTEMPTS;
  return Math.max(0, MAX_ATTEMPTS - entry.count);
}

/**
 * Get lockout time remaining in seconds
 */
export function getLockoutRemaining(identifier: string): number {
  const entry = loginAttempts.get(identifier);
  if (!entry || !entry.lockedUntil) return 0;
  const remaining = Math.max(0, entry.lockedUntil - Date.now());
  return Math.ceil(remaining / 1000);
}
