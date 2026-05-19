import { Router } from 'express';
import {
  createInvoice,
  getInvoices,
  getInvoice,
  updateInvoice,
  deleteInvoice,
  sendInvoice,
  createStripePaymentLink,
  markInvoicePaid,
} from '../controllers/invoices.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';

const router = Router();

router.use(authMiddleware, requireRole('owner'));

router.post('/', createInvoice);
router.get('/', getInvoices);
router.get('/:id', getInvoice);
router.put('/:id', updateInvoice);
router.delete('/:id', deleteInvoice);
router.post('/:id/send', sendInvoice);
router.post('/:id/stripe', createStripePaymentLink);
router.post('/:id/mark-paid', markInvoicePaid);

export default router;
