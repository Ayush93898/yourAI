import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";

const uploadDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "temp");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// now write multer config...
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, uploadDir);
  },
  filename(req, file, cb) {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

// as we only need image and pdf file
const fileFilter = (req, file, cb) => {
  if (
    file.mimetype == "application/pdf" ||
    file.mimetype.startsWith("image/")
  ) {
    cb(null, true);
  } else {
    cb(new Error("only PDF and Images are allowed."));
  }
};

export default multer({ // basically a middleware
  storage,
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
});
