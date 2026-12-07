import { Router } from 'express';
import {
  createShare,
  listShares,
  revokeShare,
  removeShare,
  getPublicShare,
} from '../controllers/share.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  createShareSchema,
  shareIdParamSchema,
  shareListQuerySchema,
  shareTokenParamSchema,
} from '../validators/share.validator.js';

const router = Router();

// Public sanitized link retrieval (no auth required)
router.get('/public/:token', validate(shareTokenParamSchema, 'params'), getPublicShare);

// Authenticated owner endpoints
router.use(authenticate);

router.post('/', validate(createShareSchema), createShare);
router.get('/', validate(shareListQuerySchema, 'query'), listShares);
router.patch('/:shareId/revoke', validate(shareIdParamSchema, 'params'), revokeShare);
router.delete('/:shareId', validate(shareIdParamSchema, 'params'), removeShare);

export default router;
