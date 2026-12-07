import { Router } from 'express';
import {
  scanText,
  scanFile,
  listScans,
  getScanById,
  deleteScan,
} from '../controllers/scan.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { scanLimiter } from '../middleware/rateLimiter.middleware.js';
import { uploadScanFile } from '../middleware/upload.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  textScanSchema,
  scanHistoryQuerySchema,
  scanIdParamSchema,
} from '../validators/scan.validator.js';

const router = Router();

router.use(authenticate);

router.post('/text', scanLimiter, validate(textScanSchema), scanText);
router.post('/file', scanLimiter, uploadScanFile, scanFile);
router.get('/', validate(scanHistoryQuerySchema, 'query'), listScans);
router.get('/:scanId', validate(scanIdParamSchema, 'params'), getScanById);
router.delete('/:scanId', validate(scanIdParamSchema, 'params'), deleteScan);

export default router;
