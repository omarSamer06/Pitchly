import { Router } from 'express';
import {
  getDashboardStats,
  getRevenueChart,
  getRecentActivity,
  getTeamWorkload,
} from '../controllers/dashboard.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';

const router = Router();

router.use(authMiddleware, requireRole('owner'));

router.get('/stats', getDashboardStats);
router.get('/revenue', getRevenueChart);
router.get('/activity', getRecentActivity);
router.get('/workload', getTeamWorkload);

export default router;
