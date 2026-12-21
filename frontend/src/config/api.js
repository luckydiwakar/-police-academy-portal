const rawEnvApiUrl = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  ""
).trim();

function normalizeApiBase(url) {
  if (!url) return "";
  const trimmed = url.replace(/\/+$/, "");
  return trimmed.endsWith("/api") ? trimmed : `${trimmed}/api`;
}

const resolvedApiBase = normalizeApiBase(rawEnvApiUrl);

if (!resolvedApiBase && import.meta.env.PROD) {
  console.warn(
    "VITE_API_URL is not configured for production. Falling back to relative /api path."
  );
}

export const API_BASE =
  resolvedApiBase ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : "/api");
