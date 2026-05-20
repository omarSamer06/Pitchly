import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { registerAgency, login, getMe } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

const limitMessage = {
  success: false,
  message: 'Too many requests, please try again later',
  data: null,
};

// Stricter caps on credential endpoints to slow brute-force attempts
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: limitMessage,
  standardHeaders: true,
  legacyHeaders: false,
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: limitMessage,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/register', registerLimiter, registerAgency);
router.post('/login', loginLimiter, login);
router.get('/me', authMiddleware, getMe);

export default router;
