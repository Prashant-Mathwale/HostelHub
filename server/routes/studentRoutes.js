import express from 'express';
import {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  getDashboardStats,
} from '../controllers/studentController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.get('/stats', protect, adminOnly, getDashboardStats);
router.get('/', protect, adminOnly, getStudents);
router.get('/:id', protect, getStudent);
router.post('/', protect, adminOnly, createStudent);
router.put('/:id', protect, updateStudent);
router.delete('/:id', protect, adminOnly, deleteStudent);

export default router;
