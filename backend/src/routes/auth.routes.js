import { Router } from 'express';
import { registerAgency, login, getMe } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/register', registerAgency);
router.post('/login', login);
router.get('/me', authMiddleware, getMe);

export default router;
