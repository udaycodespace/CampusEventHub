import { v2 as cloudinary } from "cloudinary";
import multer from "multer";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const hasCloudinary =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET;

const allowedMimeTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const fileFilter = (_req, file, cb) => {
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPEG, PNG, and WebP images are allowed"), false);
  }
};

const uploadLimits = {
  fileSize: 5 * 1024 * 1024,
};

let upload;

if (hasCloudinary) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const memoryUpload = multer({
    storage: multer.memoryStorage(),
    fileFilter,
    limits: uploadLimits,
  });

  const uploadToCloudinary = (buffer) =>
    new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: "campus-event-hub",
          resource_type: "image",
          transformation: [
            { width: 1200, height: 675, crop: "limit" },
          ],
        },
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );

      stream.end(buffer);
    });

  upload = {
    single: (fieldName) => (req, res, next) => {
      memoryUpload.single(fieldName)(req, res, async (err) => {
        if (err) return next(err);
        if (!req.file) return next();

        try {
          const result = await uploadToCloudinary(req.file.buffer);

          req.file.path = result.secure_url;
          req.file.filename = result.public_id;

          next();
        } catch (uploadError) {
          next(uploadError);
        }
      });
    },
  };

  console.log("Image storage: Cloudinary");
} else {
  const uploadsDir = path.join(__dirname, "..", "uploads");

  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  const diskStorage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadsDir),
    filename: (_req, file, cb) => {
      const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${unique}${path.extname(file.originalname)}`);
    },
  });

  const diskUpload = multer({
    storage: diskStorage,
    fileFilter,
    limits: uploadLimits,
  });

  upload = {
    single: (fieldName) => (req, res, next) => {
      diskUpload.single(fieldName)(req, res, (err) => {
        if (err) return next(err);

        if (req.file) {
          const relativePath = `/uploads/${req.file.filename}`;
          const firstFrontend =
            process.env.FRONTEND_URL?.split(",")[0] ||
            "http://localhost:5173";

          req.file.path = `${
            firstFrontend.replace("5173", "5000") ||
            "http://localhost:5000"
          }${relativePath}`;
        }

        next();
      });
    },
  };

  console.log("Cloudinary not configured: using local disk storage.");
}

export { upload };
export default cloudinary;
