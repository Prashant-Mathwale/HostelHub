import express from 'express';
import {
  getFees,
  getStudentFees,
  getMyFees,
  createFee,
  updateFee,
  deleteFee,
  getFeeChartData,
} from '../controllers/feeController.js';
import { protect, adminOnly } from '../middleware/auth.js';

// Create a new router instance for fee-related endpoints
const router = express.Router();

/**
 * @route   GET /api/fees/chart
 * @desc    Fetch statistical data of fees (Paid vs Pending) for dashboard visualization
 * @access  Private (Admin Only)
 */
router.get('/chart', protect, adminOnly, getFeeChartData);

/**
 * @route   GET /api/fees/my
 * @desc    Fetch the logged-in student's personal fee records
 * @access  Private (Logged-in Student)
 */
router.get('/my', protect, getMyFees);

/**
 * @route   GET /api/fees/student/:id
 * @desc    Fetch a specific student's fee history by their student database ID
 * @access  Private (Admin & Authorized User)
 */
router.get('/student/:id', protect, getStudentFees);

/**
 * @route   GET /api/fees/
 * @desc    Fetch all fee records across the entire hostel
 * @access  Private (Admin Only)
 */
router.get('/', protect, adminOnly, getFees);

/**
 * @route   POST /api/fees/
 * @desc    Create/generate a new fee bill for a student
 * @access  Private (Admin Only)
 */
router.post('/', protect, adminOnly, createFee);

/**
 * @route   PUT /api/fees/:id
 * @desc    Update a specific fee status, amount, or billing month by fee ID (e.g. marking as paid)
 * @access  Private (Admin Only)
 */
router.put('/:id', protect, adminOnly, updateFee);

/**
 * @route   DELETE /api/fees/:id
 * @desc    Remove/Delete a fee record by fee ID from the database
 * @access  Private (Admin Only)
 */
router.delete('/:id', protect, adminOnly, deleteFee);

export default router;
