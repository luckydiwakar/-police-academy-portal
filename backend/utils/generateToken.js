import jwt from "jsonwebtoken";

function generateToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET environment variable is missing");
  }
  if (
    process.env.NODE_ENV === "production" &&
    secret === "change_this_to_a_long_random_secret"
  ) {
    throw new Error("JWT_SECRET must be changed to a secure secret in production");
  }

  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
      tokenVersion: user.tokenVersion ?? 0,
    },
    secret,
    { expiresIn: "7d" }
  );
}

export default generateToken;
