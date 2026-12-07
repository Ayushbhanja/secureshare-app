import { AppError } from '../utils/AppError.js';

/**
 * Validates req[source] ('body' | 'query' | 'params') against a Zod schema.
 */
export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.') || source,
        message: issue.message,
      }));
      return next(new AppError('Validation failed', 400, 'VALIDATION_ERROR', details));
    }

    req[source] = result.data;
    return next();
  };
}
