import { Router } from 'express';
import {
  generatePitch,
  generateCopy,
  generateCampaignReport,
  detectDeadlineRisk,
  chatWithAssistant,
} from '../controllers/ai.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';

const router = Router();

router.use(authMiddleware, requireRole('owner', 'member'));

router.post('/pitch', generatePitch);
router.post('/copy', generateCopy);
router.post('/report/:id', generateCampaignReport);
router.get('/risk', detectDeadlineRisk);
router.post('/chat', chatWithAssistant);

export default router;
