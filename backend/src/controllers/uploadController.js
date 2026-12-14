// File uploads for the admin panel (profile photo, resume).
//
// Where a file ends up depends on configuration:
//   - Cloudinary, when CLOUDINARY_* env vars are set (recommended in production,
//     where host disks are ephemeral and wiped on every deploy).
//   - The local `uploads/` folder otherwise, served back at `/uploads/...`.
// Either way the endpoint returns the stored file's public URL, which the admin
// panel saves in the profile (avatar / resumeUrl).
//
// Every uploaded picture is converted to WebP before it is stored, so all the
// images the site serves are small and in one consistent format. Resumes and
// other documents are stored untouched.

const path = require("path");
const fs = require("fs");
const multer = require("multer");
const sharp = require("sharp");
const { v2: cloudinary } = require("cloudinary");

const env = require("../config/env");
const ApiError = require("../utils/ApiError");

// Where local fallback files live (backend/uploads). Created on first run so a
// fresh clone works without any manual setup. Also exported so the server can
// serve this folder as static files.
const uploadsDir = path.join(__dirname, "..", "..", "uploads");
try {
  fs.mkdirSync(uploadsDir, { recursive: true });
} catch {
  // Serverless hosts (Vercel) mount a read-only filesystem, so the folder
  // cannot be created there. That is fine: production uploads go to Cloudinary,
  // and this local fallback is only used on hosts with a writable disk.
}

if (env.cloudinaryEnabled) {
  cloudinary.config({
    cloud_name: env.cloudinary.cloudName,
    api_key: env.cloudinary.apiKey,
    api_secret: env.cloudinary.apiSecret,
  });
}

// Allowed kinds of upload, keyed by the `?type=` query value.
const KINDS = {
  image: {
    maxSize: 5 * 1024 * 1024,
    types: ["image/png", "image/jpeg", "image/webp", "image/gif", "image/svg+xml"],
  },
  resume: {
    maxSize: 10 * 1024 * 1024,
    types: ["application/pdf"],
  },
};

// Falls back to the image rules when no/unknown `type` is given.
function kindFor(value) {
  return value === "resume" ? KINDS.resume : KINDS.image;
}

// Keeps the original file extension so the file opens correctly in the browser.
function extensionFor(file) {
  const original = path.extname(file.originalname).toLowerCase();
  if (original) return original;

  const byMime = {
    "image/png": ".png",
    "image/jpeg": ".jpg",
    "image/webp": ".webp",
    "image/gif": ".gif",
    "image/svg+xml": ".svg",
    "application/pdf": ".pdf",
  };
  return byMime[file.mimetype] || "";
}

// A safe, readable file name: "My Photo.PNG" -> "my-photo-1720000000-1234.png".
function buildFileName(file) {
  const base = path
    .basename(file.originalname, path.extname(file.originalname))
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

  const unique = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
  return `${base || "file"}-${unique}${extensionFor(file)}`;
}

// Files are held in memory so the same buffer can go to Cloudinary or the disk.
const upload = multer({
  storage: multer.memoryStorage(),
  // Hard ceiling; the per-kind limit is enforced again in the handler below.
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!kindFor(req.query.type).types.includes(file.mimetype)) {
      return cb(new ApiError(400, `Unsupported file type: ${file.mimetype}`));
    }
    return cb(null, true);
  },
});

// Runs multer and turns its errors into our ApiError shape.
function receiveFile(req, res, next) {
  upload.single("file")(req, res, (error) => {
    if (!error) return next();
    if (error.code === "LIMIT_FILE_SIZE") {
      return next(new ApiError(400, "File is too large."));
    }
    return next(error);
  });
}

// Streams a buffer to Cloudinary and resolves with the upload result.
function uploadToCloudinary(buffer, options) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) reject(error);
      else resolve(result);
    });
    stream.end(buffer);
  });
}

// Rewrites an uploaded picture as WebP. WebP is far smaller than PNG or JPEG at
// the same visual quality, and every current browser can display it.
async function toWebp(file) {
  // Animated images keep their frames; everything else is a single page.
  const animated = file.mimetype === "image/gif" || file.mimetype === "image/webp";
  const image = sharp(file.buffer, { animated });

  // Phone photos usually store their rotation in EXIF, which a WebP conversion
  // drops, so the rotation has to be baked into the pixels first.
  if (!animated) image.rotate();

  return image.webp({ quality: 82 }).toBuffer();
}

// Responds with the stored file's public URL.
async function saveUpload(req, res, next) {
  try {
    if (!req.file) throw new ApiError(400, "No file was uploaded.");

    const kind = req.query.type === "resume" ? "resume" : "image";
    const { maxSize } = KINDS[kind];

    // Reject files that pass multer's global limit but exceed this kind's limit.
    if (req.file.size > maxSize) {
      const limit = Math.round(maxSize / (1024 * 1024));
      throw new ApiError(400, `File is larger than ${limit} MB.`);
    }

    // Pictures are stored as WebP, so what gets written out is a converted copy.
    let buffer = req.file.buffer;
    let fileName = buildFileName(req.file);

    if (kind === "image") {
      try {
        buffer = await toWebp(req.file);
      } catch {
        throw new ApiError(400, "Could not process that image.");
      }
      // The stored picture is WebP whatever the original format was.
      fileName = `${fileName.replace(/\.[^.]+$/, "")}.webp`;
    }

    let url;

    if (env.cloudinaryEnabled) {
      // PDFs are stored as "raw" (kept as a downloadable file, not a preview
      // image), and their public_id must keep the .pdf extension.
      const resourceType = kind === "resume" ? "raw" : "image";
      const publicId =
        kind === "resume" ? fileName : fileName.replace(/\.[^.]+$/, "");

      const result = await uploadToCloudinary(buffer, {
        folder: `portfolio/${kind === "resume" ? "resumes" : "avatars"}`,
        resource_type: resourceType,
        public_id: publicId,
      });

      url = result.secure_url;
    } else {
      await fs.promises.writeFile(path.join(uploadsDir, fileName), buffer);
      url = `${env.serverUrl}/uploads/${fileName}`;
    }

    res.status(201).json({
      url,
      name: req.file.originalname,
      type: kind,
      size: buffer.length,
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { uploadsDir, uploadFile: [receiveFile, saveUpload] };
