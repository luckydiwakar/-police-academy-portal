import jwt from "jsonwebtoken";

const PLACEHOLDER_SECRETS = new Set([
  "change_this_to_a_long_random_secret",
  "replace_with_a_long_random_secret_at_least_32_chars",
]);

let warnedWeakDevSecret = false;

export const JWT_ISSUER = "svpnpa-portal";
export const JWT_AUDIENCE = "svpnpa-portal-users";

export const JWT_VERIFY_OPTIONS = {
  algorithms: ["HS256"],
  issuer: JWT_ISSUER,
  audience: JWT_AUDIENCE,
};

export function getJwtSecret() {
  const secret = String(process.env.JWT_SECRET || "").trim();
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is missing");
  }
  if (process.env.NODE_ENV === "production") {
    if (PLACEHOLDER_SECRETS.has(secret) || secret.length < 32) {
      throw new Error(
        "JWT_SECRET must be at least 32 characters and not a default placeholder in production"
      );
    }
  } else if (
    !warnedWeakDevSecret &&
    (PLACEHOLDER_SECRETS.has(secret) || secret.length < 32)
  ) {
    warnedWeakDevSecret = true;
    console.warn(
      "Security warning: JWT_SECRET should be a strong random string of at least 32 characters."
    );
  }
  return secret;
}

function generateToken(user) {
  const secret = getJwtSecret();
  const expiresIn = user.role === "admin" ? "8h" : "24h";

  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion ?? 0,
    },
    secret,
    {
      algorithm: "HS256",
      expiresIn,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
    }
  );
}

export default generateToken;
