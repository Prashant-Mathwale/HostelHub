import express from 'express';
import {
  getRooms,
  getRoom,
  createRoom,
  updateRoom,
  deleteRoom,
  getRoomOccupancy,
} from '../controllers/roomController.js';
import { protect, adminOnly } from '../middleware/auth.js';

const router = express.Router();
router.get('/occupancy', protect, getRoomOccupancy);
router.get('/', protect, getRooms);
router.get('/:id', protect, getRoom);
router.post('/', protect, adminOnly, createRoom);
router.put('/:id', protect, adminOnly, updateRoom);
router.delete('/:id', protect, adminOnly, deleteRoom);

export default router;
