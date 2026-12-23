function hasUnsafeQueryKeys(value, depth = 0) {
  if (!value || typeof value !== "object" || depth > 8) return false;
  if (Array.isArray(value)) {
    return value.some((item) => hasUnsafeQueryKeys(item, depth + 1));
  }
  for (const key of Object.keys(value)) {
    if (key.startsWith("$") || key.includes(".")) {
      return true;
    }
    if (hasUnsafeQueryKeys(value[key], depth + 1)) {
      return true;
    }
  }
  return false;
}

function sanitizeObjectInPlace(value, depth = 0) {
  if (!value || typeof value !== "object" || depth > 10) return;

  if (Array.isArray(value)) {
    for (const item of value) {
      sanitizeObjectInPlace(item, depth + 1);
    }
    return;
  }

  for (const key of Object.keys(value)) {
    if (key.startsWith("$") || key.includes(".")) {
      delete value[key];
    } else if (key === "__proto__" || key === "constructor" || key === "prototype") {
      delete value[key];
    } else {
      sanitizeObjectInPlace(value[key], depth + 1);
    }
  }
}

export function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("X-XSS-Protection", "0");

  if (process.env.NODE_ENV === "production") {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }

  next();
}

export function sanitizeRequestInputs(req, res, next) {
  if (req.query && hasUnsafeQueryKeys(req.query)) {
    return res.status(400).json({
      success: false,
      message: "Invalid query parameters.",
    });
  }

  if (req.body && typeof req.body === "object") {
    sanitizeObjectInPlace(req.body);
  }

  if (req.params && typeof req.params === "object") {
    sanitizeObjectInPlace(req.params);
  }

  return next();
}
