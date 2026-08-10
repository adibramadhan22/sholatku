import { validationResult } from 'express-validator';
import { ApiError } from '../utils/ApiError.js';

// Run after an array of express-validator checks; throws ApiError(422) with field details on failure
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const details = errors.array().map((e) => ({ field: e.path, message: e.msg }));
    return next(new ApiError(422, 'Validasi gagal', details));
  }
  next();
}
