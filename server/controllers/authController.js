import User from '../models/User.js';
import Student from '../models/Student.js';
import generateToken from '../utils/generateToken.js';

const loginWithRole = async (req, res, requiredRole) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase().trim() });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (user.role !== requiredRole) {
      return res.status(403).json({
        message:
          requiredRole === 'admin'
            ? 'Access denied. Use the student portal to sign in.'
            : 'Access denied. Use the admin portal to sign in.',
      });
    }
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const loginAdmin = (req, res) => loginWithRole(req, res, 'admin');
export const loginStudent = (req, res) => loginWithRole(req, res, 'student');

export const register = async (req, res) => {
  let createdUser = null;
  let isNewUser = false;
  try {
    const { name, email, password, phone, course, year, guardianName, guardianPhone } = req.body;

    if (!name?.trim() || !email?.trim() || !password || !course?.trim()) {
      return res.status(400).json({ message: 'Name, email, password, and course are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const studentYear = Number(year);
    if (!studentYear || studentYear < 1 || studentYear > 6) {
      return res.status(400).json({ message: 'Year must be between 1 and 6' });
    }

    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) {
      const existingStudent = await Student.findOne({ userId: exists._id });
      if (existingStudent) {
        return res.status(400).json({ message: 'An account with this email already exists. Try signing in.' });
      }
      if (exists.role !== 'student') {
        return res.status(400).json({ message: 'This email is registered as admin' });
      }
      createdUser = exists;
    } else {
      createdUser = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password,
        phone: phone?.trim() || '',
        role: 'student',
      });
      isNewUser = true;
    }

    const existingProfile = await Student.findOne({ userId: createdUser._id });
    if (existingProfile) {
      return res.status(400).json({ message: 'An account with this email already exists. Try signing in.' });
    }

    await Student.create({
      userId: createdUser._id,
      course: course.trim(),
      year: studentYear,
      guardianName: guardianName?.trim() || '',
      guardianPhone: guardianPhone?.trim() || '',
    });

    res.status(201).json({
      _id: createdUser._id,
      name: createdUser.name,
      email: createdUser.email,
      role: createdUser.role,
      token: generateToken(createdUser._id),
    });
  } catch (error) {
    if (isNewUser && createdUser) {
      await User.findByIdAndDelete(createdUser._id).catch(() => {});
    }

    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern || {})[0] || 'field';
      return res.status(400).json({
        message:
          field === 'email'
            ? 'An account with this email already exists'
            : `Duplicate value for ${field}. Please contact support.`,
      });
    }

    res.status(500).json({ message: error.message || 'Registration failed' });
  }
};

export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    let student = null;
    if (user.role === 'student') {
      student = await Student.findOne({ userId: user._id })
        .populate({
          path: 'roomId',
          populate: {
            path: 'assignedStudents',
            populate: { path: 'userId', select: 'name email phone' },
          },
        })
        .lean();
    }
    res.json({ user, student });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    if (!(await user.matchPassword(currentPassword))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
