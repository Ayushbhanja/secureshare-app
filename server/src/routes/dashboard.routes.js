import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  summary,
  trends,
  categories,
  recentAlerts,
} from '../controllers/dashboard.controller.js';

const router = Router();

router.use(authenticate);

router.get('/summary', summary);
router.get('/trends', trends);
router.get('/categories', categories);
router.get('/recent-alerts', recentAlerts);

export default router;
