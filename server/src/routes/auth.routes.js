import { Router } from 'express';
import {
  register,
  login,
  refresh,
  logout,
  getMe,
  updatePassword,
} from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { authLimiter } from '../middleware/rateLimiter.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
} from '../validators/auth.validator.js';

const router = Router();

router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/refresh', authLimiter, refresh);

router.post('/logout', authenticate, logout);
router.get('/me', authenticate, getMe);
router.patch('/me/password', authenticate, validate(changePasswordSchema), updatePassword);

export default router;
