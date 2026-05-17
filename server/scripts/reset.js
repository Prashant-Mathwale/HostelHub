import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import Student from '../models/Student.js';
import Room from '../models/Room.js';
import Fee from '../models/Fee.js';
import Complaint from '../models/Complaint.js';

dotenv.config();

const resetDatabase = async () => {
  try {
    console.log('Connecting to database...');
    await connectDB();

    console.log('Clearing Complaints...');
    await Complaint.deleteMany({});

    console.log('Clearing Fees...');
    await Fee.deleteMany({});

    console.log('Clearing Student Profiles...');
    await Student.deleteMany({});

    console.log('Clearing Student User Accounts...');
    // Delete only users that have a 'student' role, keeping the Admin account safe
    await User.deleteMany({ role: 'student' });

    console.log('Resetting Room occupancy details...');
    // Reset all rooms (including the 7 newly added rooms) back to empty and available
    await Room.updateMany(
      {},
      {
        occupiedCount: 0,
        assignedStudents: [],
        status: 'available',
      }
    );

    console.log('Ensuring Master Admin account exists...');
    const adminExists = await User.findOne({ email: 'admin@hostel.com' });
    if (!adminExists) {
      await User.create({
        name: 'Hostel Admin',
        email: 'admin@hostel.com',
        password: 'admin123',
        role: 'admin',
        phone: '9876543210',
      });
      console.log('Created Admin account: admin@hostel.com / admin123');
    } else {
      console.log('Master Admin account is verified and ready.');
    }

    console.log('==========================================');
    console.log('🎉 DATABASE RESET SUCCESSFULLY COMPLETED! 🎉');
    console.log('All student accounts, records, complaints, and fees have been cleared.');
    console.log('Hostel rooms have been reset to fully available.');
    console.log('Ready for the interview demonstration!');
    console.log('==========================================');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error resetting database:', error.message);
    process.exit(1);
  }
};

resetDatabase();
