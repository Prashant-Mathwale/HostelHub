import Complaint from '../models/Complaint.js';
import Student from '../models/Student.js';

const populateComplaint = [
  { path: 'studentId', populate: { path: 'userId', select: 'name email' } },
  { path: 'roomId', select: 'roomNumber floor' },
];

export const getComplaints = async (req, res) => {
  try {
    const { status, category, priority } = req.query;
    const query = {};
    if (status) query.status = status;
    if (category) query.category = category;
    if (priority) query.priority = priority;
    const complaints = await Complaint.find(query)
      .populate(populateComplaint)
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyComplaints = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(404).json({ message: 'Student profile not found' });
    const complaints = await Complaint.find({ studentId: student._id })
      .populate(populateComplaint)
      .sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createComplaint = async (req, res) => {
  try {
    const student = await Student.findOne({ userId: req.user._id });
    if (!student) return res.status(404).json({ message: 'Student profile not found' });
    const complaint = await Complaint.create({
      ...req.body,
      studentId: student._id,
      roomId: student.roomId,
    });
    const populated = await Complaint.findById(complaint._id).populate(populateComplaint);
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    const student = await Student.findOne({ userId: req.user._id });

    if (req.user.role === 'student') {
      if (complaint.studentId.toString() !== student?._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      if (complaint.status !== 'open') {
        return res.status(400).json({ message: 'Can only edit open complaints' });
      }
      const { title, description, category, priority } = req.body;
      Object.assign(complaint, { title, description, category, priority });
    } else {
      const { status, adminReply, priority } = req.body;
      if (status) complaint.status = status;
      if (adminReply !== undefined) complaint.adminReply = adminReply;
      if (priority) complaint.priority = priority;
      if (status === 'resolved') complaint.resolvedAt = new Date();
    }

    await complaint.save();
    const populated = await Complaint.findById(complaint._id).populate(populateComplaint);
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteComplaint = async (req, res) => {
  try {
    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) return res.status(404).json({ message: 'Complaint not found' });

    if (req.user.role === 'student') {
      const student = await Student.findOne({ userId: req.user._id });
      if (complaint.studentId.toString() !== student?._id.toString()) {
        return res.status(403).json({ message: 'Not authorized' });
      }
    }

    await Complaint.findByIdAndDelete(req.params.id);
    res.json({ message: 'Complaint deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
