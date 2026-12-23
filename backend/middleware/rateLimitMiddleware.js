const buckets = new Map();

const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let lastCleanupAt = Date.now();

function pruneExpiredBuckets(now) {
  if (now - lastCleanupAt < CLEANUP_INTERVAL_MS) return;
  lastCleanupAt = now;
  for (const [key, entry] of buckets.entries()) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }
}

function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
}

export function createRateLimiter({
  windowMs = 15 * 60 * 1000,
  max = 100,
  keyPrefix = "global",
  message = "Too many requests. Please try again later.",
  keyGenerator = null,
} = {}) {
  return function rateLimiter(req, res, next) {
    const now = Date.now();
    pruneExpiredBuckets(now);

    const identifier = keyGenerator ? keyGenerator(req) : getClientIp(req);
    const key = `${keyPrefix}:${identifier}`;

    let entry = buckets.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(key, entry);
    }

    entry.count += 1;

    const remaining = Math.max(0, max - entry.count);
    const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));

    res.setHeader("X-RateLimit-Limit", String(max));
    res.setHeader("X-RateLimit-Remaining", String(remaining));

    if (entry.count > max) {
      res.setHeader("Retry-After", String(retryAfterSec));
      return res.status(429).json({
        success: false,
        message,
        retryAfterSeconds: retryAfterSec,
      });
    }

    return next();
  };
}

export const authLoginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  keyPrefix: "auth-login",
  message:
    "Too many login attempts from this network. Please wait 15 minutes before trying again.",
});

export const authRegisterRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 15,
  keyPrefix: "auth-register",
  message:
    "Too many account registration attempts from this network. Please try again later.",
});

export const passwordChangeRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  keyPrefix: "auth-password",
  keyGenerator: (req) => `${getClientIp(req)}:${req.user?._id || "anon"}`,
  message:
    "Too many password change attempts. Please wait 15 minutes and try again.",
});

export const apiRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 300,
  keyPrefix: "api-general",
  message: "Rate limit exceeded. Please slow down your requests.",
});
