import express from 'express';
import {
  getCurrentMess,
  getAllMess,
  createMess,
  updateMess,
  deleteMess,
} from '../controllers/messController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.get('/', protect, getCurrentMess);
router.get('/all', protect, adminOnly, getAllMess);
router.post('/', protect, adminOnly, createMess);
router.put('/:id', protect, adminOnly, updateMess);
router.delete('/:id', protect, adminOnly, deleteMess);

export default router;
