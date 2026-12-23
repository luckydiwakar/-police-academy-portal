import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const UPLOAD_ROOT_DIR = path.resolve(__dirname, "../uploads");
export const UPLOAD_VIDEO_DIR = path.join(UPLOAD_ROOT_DIR, "videos");

fs.mkdirSync(UPLOAD_VIDEO_DIR, { recursive: true });

const ALLOWED_VIDEO_EXTENSIONS = new Set([
  ".mp4",
  ".webm",
  ".ogg",
  ".ogv",
  ".mov",
  ".m4v",
  ".mkv",
]);

const ALLOWED_VIDEO_MIME_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/ogg",
  "video/quicktime",
  "video/x-m4v",
  "video/x-matroska",
  "application/octet-stream",
]);

const MAX_VIDEO_BYTES = 250 * 1024 * 1024;

function sanitizeBaseName(originalName) {
  const ext = path.extname(originalName || "");
  const base = path.basename(originalName || "training-video", ext);
  const cleaned = base
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return cleaned || "training-video";
}

const storage = multer.diskStorage({
  destination(req, file, cb) {
    fs.mkdirSync(UPLOAD_VIDEO_DIR, { recursive: true });
    cb(null, UPLOAD_VIDEO_DIR);
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const resolvedExt = ALLOWED_VIDEO_EXTENSIONS.has(ext) ? ext : ".mp4";
    const base = sanitizeBaseName(file.originalname);
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${uniqueSuffix}-${base}${resolvedExt}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_VIDEO_BYTES,
  },
  fileFilter(req, file, cb) {
    const ext = path.extname(file.originalname || "").toLowerCase();
    const mime = String(file.mimetype || "").toLowerCase();
    const validExt = ALLOWED_VIDEO_EXTENSIONS.has(ext);
    const validMime = mime.startsWith("video/") || ALLOWED_VIDEO_MIME_TYPES.has(mime);

    if (!validExt || !validMime) {
      const err = new Error(
        "Unsupported video format. Please upload MP4, WebM, MOV, M4V, OGG, or MKV files."
      );
      err.statusCode = 400;
      return cb(err);
    }

    return cb(null, true);
  },
});

export function uploadVideoSingle(req, res, next) {
  upload.single("video")(req, res, (err) => {
    if (!err) return next();

    if (err instanceof multer.MulterError) {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({
          success: false,
          message: "Video file is too large. Maximum allowed size is 250 MB.",
        });
      }
      return res.status(400).json({
        success: false,
        message: err.message || "Video upload error.",
      });
    }

    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message || "Invalid video upload.",
    });
  });
}

export async function deleteUploadedVideoFileIfUnused(
  videoUrl,
  TrainingVideoModel,
  excludeVideoId = null
) {
  const raw = String(videoUrl || "").trim();
  if (!raw.startsWith("/uploads/videos/")) return;

  const fileName = path.basename(raw);
  if (!fileName || fileName === "." || fileName === "..") return;

  const targetPath = path.resolve(UPLOAD_VIDEO_DIR, fileName);
  if (!targetPath.startsWith(UPLOAD_VIDEO_DIR + path.sep)) return;

  const query = excludeVideoId
    ? { videoUrl: raw, _id: { $ne: excludeVideoId } }
    : { videoUrl: raw };

  const inUseCount = await TrainingVideoModel.countDocuments(query);
  if (inUseCount > 0) return;

  try {
    await fs.promises.unlink(targetPath);
  } catch {
    // Ignore missing file on disk cleanly
  }
}
