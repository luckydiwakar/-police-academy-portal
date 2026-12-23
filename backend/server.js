
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import resultRoutes from "./routes/resultRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import trainingRoutes from "./routes/trainingRoutes.js";
import { ensureSeedData } from "./utils/ensureSeedData.js";
import { getJwtSecret } from "./utils/generateToken.js";
import { UPLOAD_ROOT_DIR } from "./middleware/uploadVideoMiddleware.js";
import {
  sanitizeRequestInputs,
  securityHeaders,
} from "./middleware/securityMiddleware.js";
import { apiRateLimiter } from "./middleware/rateLimitMiddleware.js";
import { notFound, errorHandler } from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(securityHeaders);

function normalizeOrigin(value = "") {
  return String(value).trim().replace(/\/+$/, "");
}

function buildOriginMatcher(pattern) {
  if (!pattern.includes("*")) {
    return (origin) => origin === pattern;
  }
  const escaped = pattern
    .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*");
  const regex = new RegExp(`^${escaped}$`);
  return (origin) => regex.test(origin);
}

const rawEnvOrigins = [
  process.env.CLIENT_URL,
  process.env.CLIENT_ORIGIN,
  process.env.FRONTEND_URL,
  process.env.CORS_ORIGIN,
  process.env.CORS_ORIGINS,
]
  .filter(Boolean)
  .join(",");

const configuredOrigins = rawEnvOrigins
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const devLocalOrigins =
  process.env.NODE_ENV === "production"
    ? []
    : [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
      ];

if (process.env.NODE_ENV === "production" && configuredOrigins.length === 0) {
  console.warn(
    "Warning: CLIENT_URL is not set in production. Browser cross-origin requests will be rejected by CORS."
  );
}

const allowedOriginMatchers = Array.from(
  new Set([...configuredOrigins, ...devLocalOrigins])
).map(buildOriginMatcher);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }
      const normalized = normalizeOrigin(origin);
      if (allowedOriginMatchers.some((matches) => matches(normalized))) {
        return callback(null, true);
      }
      const err = new Error(`CORS origin not allowed: ${origin}`);
      err.statusCode = 403;
      return callback(err);
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 204,
  })
);

app.use(express.json({ limit: "512kb" }));
app.use(sanitizeRequestInputs);
app.use("/api", apiRateLimiter);

app.use(
  "/uploads",
  express.static(UPLOAD_ROOT_DIR, {
    setHeaders(res) {
      res.setHeader("Accept-Ranges", "bytes");
      res.setHeader("Cross-Origin-Resource-Policy", "cross-origin");
    },
  })
);

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Police Academy Backend is running!",
  });
});

app.get("/api/health", (req, res) => {
  const readyStateMap = {
    0: "disconnected",
    1: "connected",
    2: "connecting",
    3: "disconnecting",
  };
  const isConnected = mongoose.connection.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    success: isConnected,
    database: {
      state: readyStateMap[mongoose.connection.readyState] || "unknown",
      name: mongoose.connection.name || null,
      host: mongoose.connection.host || null,
    },
    message: isConnected ? "API and database are working" : "Database not connected",
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/training", trainingRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = Number(process.env.PORT) || 5000;

const startServer = async () => {
  try {
    getJwtSecret();
    await connectDB();
    await ensureSeedData();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

const currentFilePath = path.resolve(fileURLToPath(import.meta.url));
const entryFilePath = process.argv[1] ? path.resolve(process.argv[1]) : "";
const isMainModule =
  process.platform === "win32"
    ? currentFilePath.toLowerCase() === entryFilePath.toLowerCase()
    : currentFilePath === entryFilePath;

if (isMainModule) {
  startServer();
}

export { app, startServer };
