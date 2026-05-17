import User from '../models/User.js';
import Student from '../models/Student.js';
import Room from '../models/Room.js';

const populateStudent = [
  { path: 'userId', select: '-password' },
  { path: 'roomId' },
];

const syncRoomOccupancy = async (roomId) => {
  if (!roomId) return;
  const room = await Room.findById(roomId).populate('assignedStudents');
  if (!room) return;
  room.occupiedCount = room.assignedStudents.length;
  room.status =
    room.status === 'maintenance'
      ? 'maintenance'
      : room.occupiedCount >= room.capacity
        ? 'full'
        : 'available';
  await room.save();
};

export const getStudents = async (req, res) => {
  try {
    const { search, course, year, roomId, page = 1, limit = 10 } = req.query;
    const query = {};
    if (course) query.course = course;
    if (year) query.year = Number(year);
    if (roomId) query.roomId = roomId;

    let students = await Student.find(query).populate(populateStudent).sort({ createdAt: -1 });

    if (search) {
      const s = search.toLowerCase();
      students = students.filter(
        (st) =>
          st.userId?.name?.toLowerCase().includes(s) ||
          st.userId?.email?.toLowerCase().includes(s) ||
          st.course?.toLowerCase().includes(s)
      );
    }

    const total = students.length;
    const start = (Number(page) - 1) * Number(limit);
    const paginated = students.slice(start, start + Number(limit));

    res.json({ students: paginated, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).populate(populateStudent);
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createStudent = async (req, res) => {
  try {
    const { name, email, password, phone, course, year, roomId, guardianName, guardianPhone } =
      req.body;

    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already exists' });

    const user = await User.create({
      name,
      email,
      password: password || 'student123',
      phone: phone || '',
      role: 'student',
    });

    const student = await Student.create({
      userId: user._id,
      course,
      year,
      roomId: roomId || null,
      guardianName: guardianName || '',
      guardianPhone: guardianPhone || '',
    });

    if (roomId) {
      const room = await Room.findById(roomId);
      if (room && room.occupiedCount < room.capacity) {
        room.assignedStudents.push(student._id);
        room.occupiedCount += 1;
        if (room.occupiedCount >= room.capacity) room.status = 'full';
        await room.save();
        await syncRoomOccupancy(roomId);
      }
    }

    const populated = await Student.findById(student._id).populate(populateStudent);
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    if (req.user.role === 'student') {
      const own = await Student.findOne({ userId: req.user._id });
      if (own?._id.toString() !== req.params.id) {
        return res.status(403).json({ message: 'Not authorized' });
      }
      const { phone, guardianName, guardianPhone } = req.body;
      if (phone) await User.findByIdAndUpdate(student.userId, { phone });
      if (guardianName !== undefined) student.guardianName = guardianName;
      if (guardianPhone !== undefined) student.guardianPhone = guardianPhone;
      await student.save();
      const populated = await Student.findById(student._id).populate(populateStudent);
      return res.json(populated);
    }

    const { name, phone, course, year, roomId, guardianName, guardianPhone, feeStatus } = req.body;

    if (name || phone) {
      await User.findByIdAndUpdate(student.userId, {
        ...(name && { name }),
        ...(phone && { phone }),
      });
    }

    const oldRoomId = student.roomId?.toString();

    Object.assign(student, {
      ...(course && { course }),
      ...(year && { year }),
      ...(guardianName !== undefined && { guardianName }),
      ...(guardianPhone !== undefined && { guardianPhone }),
      ...(feeStatus && { feeStatus }),
      ...(roomId !== undefined && { roomId: roomId || null }),
    });

    if (roomId !== undefined && oldRoomId !== (roomId || null)?.toString()) {
      if (oldRoomId) {
        await Room.findByIdAndUpdate(oldRoomId, {
          $pull: { assignedStudents: student._id },
        });
        await syncRoomOccupancy(oldRoomId);
      }
      if (roomId) {
        const room = await Room.findById(roomId);
        if (room) {
          room.assignedStudents.push(student._id);
          await room.save();
          await syncRoomOccupancy(roomId);
        }
      }
    }

    await student.save();
    const populated = await Student.findById(student._id).populate(populateStudent);
    res.json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteStudent = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ message: 'Student not found' });

    if (student.roomId) {
      await Room.findByIdAndUpdate(student.roomId, {
        $pull: { assignedStudents: student._id },
      });
      await syncRoomOccupancy(student.roomId);
    }

    await User.findByIdAndDelete(student.userId);
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const availableRooms = await Room.countDocuments({ status: 'available' });
    const pendingFees = await import('../models/Fee.js').then((m) =>
      m.default.countDocuments({ status: { $in: ['pending', 'overdue'] } })
    );
    const openComplaints = await import('../models/Complaint.js').then((m) =>
      m.default.countDocuments({ status: { $in: ['open', 'in-progress'] } })
    );
    res.json({ totalStudents, availableRooms, pendingFees, openComplaints });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
