import { Router } from 'express';
import {
  getPortalCampaigns,
  getPortalCampaign,
  getPortalDeliverables,
  reviewDeliverable,
  addPortalComment,
  getPortalInvoices,
} from '../controllers/portal.controller.js';
import { initiatePortalPayment } from '../controllers/invoices.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';

const router = Router();

router.use(authMiddleware, requireRole('client'));

router.get('/campaigns', getPortalCampaigns);
router.get('/campaigns/:id', getPortalCampaign);
router.get('/campaigns/:id/deliverables', getPortalDeliverables);
router.put('/campaigns/:id/deliverables/:dId', reviewDeliverable);
router.post('/campaigns/:id/deliverables/:dId/comment', addPortalComment);
router.get('/invoices', getPortalInvoices);
router.post('/invoices/:id/pay', initiatePortalPayment);

export default router;
