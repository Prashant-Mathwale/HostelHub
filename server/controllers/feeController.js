import Fee from '../models/Fee.js';
import Student from '../models/Student.js';

// Configuration object used by Mongoose to perform deep population.
// This tells Mongoose to populate 'studentId' (from the Student model)
// and then populate 'userId' nested inside it, only selecting name and email.
const populateFee = {
  path: 'studentId',
  populate: { path: 'userId', select: 'name email' },
};

/**
 * Helper Algorithm: Automatically Synchronize Student's Profile Fee Status
 * This gets called whenever a fee bill is created, modified, or deleted.
 * It re-evaluates all active fees for the student and aligns their profile 'feeStatus' state.
 * 
 * @param {ObjectId|Object} studentIdInput - The ID or document of the student
 */
const updateStudentFeeStatus = async (studentIdInput) => {
  try {
    // Extract raw ObjectId string regardless of whether studentId is a string or full object
    const studentId = studentIdInput?._id || studentIdInput;
    if (!studentId) return;

    // 1. Fetch all fees belonging to this specific student
    const fees = await Fee.find({ studentId });
    
    // 2. If no bills exist at all, set student profile status to 'paid' (clean slate)
    if (fees.length === 0) {
      await Student.findByIdAndUpdate(studentId, { feeStatus: 'paid' });
      return;
    }

    // 3. Priority Check 1: If ANY single bill is 'overdue', the student's status becomes 'overdue'
    const hasOverdue = fees.some((f) => f.status === 'overdue');
    if (hasOverdue) {
      await Student.findByIdAndUpdate(studentId, { feeStatus: 'overdue' });
      return;
    }

    // 4. Priority Check 2: If there are no overdue fees but at least one is 'pending', the status is 'pending'
    const hasPending = fees.some((f) => f.status === 'pending');
    if (hasPending) {
      await Student.findByIdAndUpdate(studentId, { feeStatus: 'pending' });
      return;
    }

    // 5. If all bills are marked as 'paid', set the profile status to 'paid'
    await Student.findByIdAndUpdate(studentId, { feeStatus: 'paid' });
  } catch (error) {
    console.error('Error updating student fee status:', error.message);
  }
};

/**
 * Controller: Get All Fees (Admin Dashboard View)
 * Supports query filters based on status, month, and studentId.
 */
export const getFees = async (req, res) => {
  try {
    const { status, month, studentId } = req.query;
    const query = {};
    
    // Dynamically build the MongoDB search query based on URL request query filters
    if (status) query.status = status;
    if (month) query.month = month;
    if (studentId) query.studentId = studentId;
    
    // Find matching fees, populate student profile details, and sort by latest creation date
    const fees = await Fee.find(query).populate(populateFee).sort({ createdAt: -1 });
    res.json(fees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Controller: Get Fees for a Specific Student (Admin view of individual history)
 */
export const getStudentFees = async (req, res) => {
  try {
    const fees = await Fee.find({ studentId: req.params.id })
      .populate(populateFee)
      .sort({ year: -1, createdAt: -1 }); // Sort by year descending, then creation date
    res.json(fees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Controller: Get Personal Fees (Student Dashboard View)
 * Validates student token identity and returns their custom invoice history.
 */
export const getMyFees = async (req, res) => {
  try {
    // Locate the student profile document associated with the logged-in User ID (obtained via protect middleware)
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(404).json({ message: 'Student profile not found' });
    
    // Find all fees belonging to this student
    const fees = await Fee.find({ studentId: student._id }).sort({ year: -1, createdAt: -1 });
    res.json(fees);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Controller: Generate New Fee Invoice (Admin Action)
 * Automatically syncs the student's profile status after invoice generation.
 */
export const createFee = async (req, res) => {
  try {
    // Create new fee invoice in MongoDB
    const fee = await Fee.create(req.body);
    
    // Fire our sync algorithm to re-evaluate the student's overall fee status
    await updateStudentFeeStatus(fee.studentId);
    
    // Return the newly created fee, fully populated with student and user details
    const populated = await Fee.findById(fee._id).populate(populateFee);
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Controller: Modify/Update Fee Record (Admin Action - e.g. marking a bill as Paid)
 * Automatically tracks payment timestamps and triggers student status syncing.
 */
export const updateFee = async (req, res) => {
  try {
    const updates = { ...req.body };
    
    // If the status is updated to 'paid', automatically log the current timestamp as payment date
    if (updates.status === 'paid' && !updates.paymentDate) {
      updates.paymentDate = new Date();
    }
    
    // Update the document in MongoDB and retrieve the updated instance with full population
    const fee = await Fee.findByIdAndUpdate(req.params.id, updates, { new: true }).populate(
      populateFee
    );
    if (!fee) return res.status(404).json({ message: 'Fee not found' });
    
    // Re-evaluate student's profile status dynamically
    await updateStudentFeeStatus(fee.studentId);
    res.json(fee);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Controller: Delete Fee Record (Admin Action)
 * Deletes a billing invoice and re-evaluates the student profile status.
 */
export const deleteFee = async (req, res) => {
  try {
    // Remove the invoice by ID from MongoDB
    const fee = await Fee.findByIdAndDelete(req.params.id);
    if (!fee) return res.status(404).json({ message: 'Fee not found' });
    
    // Re-evaluate student's profile status dynamically since this invoice no longer exists
    await updateStudentFeeStatus(fee.studentId);
    res.json({ message: 'Fee record deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Controller: Fetch Aggregate Fee Metrics (Admin Dashboard Chart Data)
 * Aggregates all paid fees and groups them by month-year for chart rendering (Recharts).
 */
export const getFeeChartData = async (req, res) => {
  try {
    // Fetch only invoices whose status is 'paid'
    const fees = await Fee.find({ status: 'paid' });
    const monthly = {};
    
    // Map-Reduce aggregate: Group sum total amount by Month-Year key
    fees.forEach((f) => {
      const key = `${f.month} ${f.year}`;
      monthly[key] = (monthly[key] || 0) + f.amount;
    });
    
    // Transform hash map into array format required by frontend charts (e.g. [{ name: "April 2026", amount: 15000 }])
    const data = Object.entries(monthly).map(([name, amount]) => ({ name, amount }));
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
