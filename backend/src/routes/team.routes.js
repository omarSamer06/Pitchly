import { Router } from 'express';
import {
  inviteTeamMember,
  getTeamMembers,
  updateTeamMember,
  removeTeamMember,
} from '../controllers/team.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/role.middleware.js';

const router = Router();

router.use(authMiddleware, requireRole('owner'));

router.post('/', inviteTeamMember);
router.get('/', getTeamMembers);
router.put('/:id', updateTeamMember);
router.delete('/:id', removeTeamMember);

export default router;
