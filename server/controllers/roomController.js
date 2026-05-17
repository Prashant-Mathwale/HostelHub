import Room from '../models/Room.js';
import Student from '../models/Student.js';

export const getRooms = async (req, res) => {
  try {
    const { status, type } = req.query;
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    const rooms = await Room.find(query)
      .populate({
        path: 'assignedStudents',
        populate: { path: 'userId', select: 'name email phone' },
      })
      .sort({ floor: 1, roomNumber: 1 });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id).populate({
      path: 'assignedStudents',
      populate: { path: 'userId', select: 'name email phone' },
    });
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createRoom = async (req, res) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateRoom = async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!room) return res.status(404).json({ message: 'Room not found' });
    if (room.occupiedCount >= room.capacity && room.status !== 'maintenance') {
      room.status = 'full';
      await room.save();
    }
    res.json(room);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRoomOccupancy = async (req, res) => {
  try {
    const rooms = await Room.find();
    const data = [
      { name: 'Available', value: rooms.filter((r) => r.status === 'available').length },
      { name: 'Full', value: rooms.filter((r) => r.status === 'full').length },
      { name: 'Maintenance', value: rooms.filter((r) => r.status === 'maintenance').length },
    ];
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    if (room.assignedStudents.length > 0) {
      return res.status(400).json({ message: 'Cannot delete room with assigned students' });
    }
    await Room.findByIdAndDelete(req.params.id);
    res.json({ message: 'Room deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
