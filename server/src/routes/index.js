import { Router } from 'express';
import mongoose from 'mongoose';
import authRoutes from './auth.routes.js';
import adminRoutes from './admin.routes.js';
import scanRoutes from './scan.routes.js';
import dashboardRoutes from './dashboard.routes.js';
import shareRoutes from './share.routes.js';
import settingsRoutes from './settings.routes.js';

const router = Router();

router.get('/health', (_req, res) => {
  const dbStates = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const dbStatus = dbStates[mongoose.connection.readyState] || 'unknown';

  res.status(200).json({
    success: true,
    message: 'SecureShare API is running',
    data: {
      service: 'secureshare-server',
      database: dbStatus,
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/scans', scanRoutes);
router.use('/shares', shareRoutes);
router.use('/settings', settingsRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/admin', adminRoutes);

export default router;
