import path from 'path';
import { ALLOWED_FILE_EXTENSIONS } from '../config/dlpPolicy.js';
import { AppError } from '../utils/AppError.js';

/**
 * Extracts UTF-8 text from an uploaded in-memory file buffer after validating
 * extension and checking for binary null bytes.
 */
export function extractTextFromFile(file) {
  if (!file || !file.buffer) {
    throw new AppError('No file uploaded', 400, 'FILE_MISSING');
  }

  const ext = path.extname(file.originalname || '').toLowerCase();
  if (!ALLOWED_FILE_EXTENSIONS.has(ext)) {
    throw new AppError(
      `Unsupported file extension "${ext || 'none'}". Allowed: ${Array.from(ALLOWED_FILE_EXTENSIONS).join(', ')}`,
      400,
      'UNSUPPORTED_FILE_TYPE',
    );
  }

  // Reject binary payloads disguised with text extensions
  if (file.buffer.includes(0x00)) {
    throw new AppError(
      'Binary content detected inside text file. Upload rejected.',
      400,
      'BINARY_FILE_REJECTED',
    );
  }

  const extractedText = file.buffer.toString('utf8');
  if (!extractedText.trim()) {
    throw new AppError('Uploaded file contains no scannable text', 400, 'EMPTY_FILE');
  }

  return {
    text: extractedText,
    fileMetadata: {
      originalName: path.basename(file.originalname),
      mimeType: file.mimetype || 'text/plain',
      extension: ext,
      sizeBytes: file.size ?? file.buffer.length,
    },
  };
}
