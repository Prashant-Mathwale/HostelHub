import express from 'express';
import {
  getComplaints,
  getMyComplaints,
  createComplaint,
  updateComplaint,
  deleteComplaint,
} from '../controllers/complaintController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.get('/my', protect, getMyComplaints);
router.get('/', protect, adminOnly, getComplaints);
router.post('/', protect, createComplaint);
router.put('/:id', protect, updateComplaint);
router.delete('/:id', protect, deleteComplaint);

export default router;
