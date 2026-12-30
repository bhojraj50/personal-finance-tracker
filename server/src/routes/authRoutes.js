import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as auth from '../controllers/authController.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { loginSchema, registerSchema } from '../utils/validators.js';

export function authRoutes({ loginLimit = 20 } = {}) {
  const router = Router();
  // Slows down password guessing.
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: loginLimit,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many attempts. Please wait 15 minutes and try again.' },
  });
  router.post('/register', limiter, validate({ body: registerSchema }), auth.register);
  router.post('/login', limiter, validate({ body: loginSchema }), auth.login);
  router.get('/me', requireAuth, auth.me);
  return router;
}
