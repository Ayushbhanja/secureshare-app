import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { authorize } from '../middleware/role.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  adminHealth,
  getAdminUsers,
  patchUserStatus,
  patchUserRole,
  getAdminEvents,
  patchAdminEvent,
  patchAdminPolicy,
} from '../controllers/admin.controller.js';
import {
  adminUserListQuerySchema,
  adminUserIdParamSchema,
  updateUserStatusSchema,
  updateUserRoleSchema,
  adminEventListQuerySchema,
  adminEventIdParamSchema,
  resolveEventSchema,
} from '../validators/admin.validator.js';
import { updatePolicySchema } from '../validators/settings.validator.js';

const router = Router();

// All admin endpoints require authentication + admin RBAC role.
router.use(authenticate, authorize('admin'));

router.get('/health', adminHealth);
router.get('/users', validate(adminUserListQuerySchema, 'query'), getAdminUsers);
router.patch(
  '/users/:userId/status',
  validate(adminUserIdParamSchema, 'params'),
  validate(updateUserStatusSchema),
  patchUserStatus,
);
router.patch(
  '/users/:userId/role',
  validate(adminUserIdParamSchema, 'params'),
  validate(updateUserRoleSchema),
  patchUserRole,
);
router.get('/events', validate(adminEventListQuerySchema, 'query'), getAdminEvents);
router.patch(
  '/events/:eventId',
  validate(adminEventIdParamSchema, 'params'),
  validate(resolveEventSchema),
  patchAdminEvent,
);
router.patch('/policy', validate(updatePolicySchema), patchAdminPolicy);

export default router;
