import { Router } from 'express';
import {
  createCampaign,
  getCampaigns,
  getCampaign,
  updateCampaign,
  deleteCampaign,
} from '../controllers/campaigns.controller.js';
import {
  createDeliverable,
  getDeliverables,
  updateDeliverable,
  deleteDeliverable,
  addComment,
  uploadFile,
} from '../controllers/deliverables.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';
import { uploadSingle } from '../middleware/upload.middleware.js';

const router = Router();

router.use(authMiddleware);

router.get('/', requireRole('owner', 'member'), getCampaigns);
router.get('/:id', requireRole('owner', 'member'), getCampaign);
router.post('/', requireRole('owner'), createCampaign);
router.put('/:id', requireRole('owner'), updateCampaign);
router.delete('/:id', requireRole('owner'), deleteCampaign);

router.post('/:id/deliverables', requireRole('owner', 'member'), createDeliverable);
router.get('/:id/deliverables', requireRole('owner', 'member'), getDeliverables);
router.put('/:id/deliverables/:dId', requireRole('owner', 'member'), updateDeliverable);
router.delete('/:id/deliverables/:dId', requireRole('owner'), deleteDeliverable);
router.post('/:id/deliverables/:dId/comment', requireRole('owner', 'member'), addComment);
router.post(
  '/:id/deliverables/:dId/upload',
  requireRole('owner', 'member'),
  uploadSingle,
  uploadFile
);

export default router;
