import { Router } from 'express';
import {
  create,
  getOne,
  list,
  remove,
  stats,
  update,
} from '../controllers/applicationController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/stats', stats);
router.get('/', list);
router.post('/', create);
router.get('/:id', getOne);
router.patch('/:id', update);
router.delete('/:id', remove);

export default router;
