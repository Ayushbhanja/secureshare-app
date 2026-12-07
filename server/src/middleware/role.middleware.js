import { AppError } from '../utils/AppError.js';

/**
 * Enforces Role-Based Access Control (RBAC) for protected routes.
 * Must be mounted after `authenticate`.
 */
export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError('Authentication required', 401, 'AUTH_REQUIRED'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(
          'You do not have permission to perform this action',
          403,
          'AUTH_FORBIDDEN',
        ),
      );
    }

    return next();
  };
}
