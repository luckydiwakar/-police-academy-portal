export function normalizeGender(raw) {
  const val = String(raw || "").trim().toLowerCase();
  if (val === "male") return "Male";
  if (val === "female") return "Female";
  if (val === "other") return "Other";
  return raw;
}

function getAuthCookieOptions() {
  const isProd = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    path: "/",
  };
}

export function attachAuthCookie(res, token, role = "user") {
  const maxAge =
    role === "admin" ? 8 * 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
  res.cookie("token", token, {
    ...getAuthCookieOptions(),
    maxAge,
  });
}

export function clearAuthCookie(res) {
  res.clearCookie("token", getAuthCookieOptions());
}
