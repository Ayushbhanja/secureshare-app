import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { getPolicySettings, patchProfile } from '../controllers/settings.controller.js';
import { updateProfileSchema } from '../validators/settings.validator.js';

const router = Router();

router.use(authenticate);

router.get('/policy', getPolicySettings);
router.patch('/profile', validate(updateProfileSchema), patchProfile);

export default router;
