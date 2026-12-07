import multer from 'multer';
import path from 'path';
import {
  ALLOWED_FILE_EXTENSIONS,
  MAX_FILE_SIZE_BYTES,
} from '../config/dlpPolicy.js';
import { AppError } from '../utils/AppError.js';

const storage = multer.memoryStorage();

function fileFilter(_req, file, cb) {
  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_FILE_EXTENSIONS.has(ext)) {
    return cb(
      new AppError(
        `Unsupported file extension "${ext || 'none'}". Allowed: ${Array.from(ALLOWED_FILE_EXTENSIONS).join(', ')}`,
        400,
        'UNSUPPORTED_FILE_TYPE',
      ),
    );
  }
  return cb(null, true);
}

export const uploadScanFile = multer({
  storage,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
  fileFilter,
}).single('file');
