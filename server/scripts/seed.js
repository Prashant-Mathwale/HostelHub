import dotenv from 'dotenv';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Room from '../models/Room.js';
import connectDB from '../config/db.js';

dotenv.config();
await connectDB();

const admin = await User.findOne({ email: 'admin@hostel.com' });
if (!admin) {
  await User.create({
    name: 'Hostel Admin',
    email: 'admin@hostel.com',
    password: 'admin123',
    role: 'admin',
    phone: '9876543210',
  });
  console.log('Admin created: admin@hostel.com / admin123');
} else {
  console.log('Admin already exists');
}

const roomCount = await Room.countDocuments();
if (roomCount === 0) {
  await Room.insertMany([
    {
      roomNumber: '101',
      floor: 1,
      type: 'double',
      capacity: 2,
      occupiedCount: 0,
      amenities: ['WiFi', 'AC', 'Study Table'],
      status: 'available',
      pricePerMonth: 8000,
    },
    {
      roomNumber: '102',
      floor: 1,
      type: 'triple',
      capacity: 3,
      occupiedCount: 0,
      amenities: ['WiFi', 'Fan', 'Wardrobe'],
      status: 'available',
      pricePerMonth: 6000,
    },
    {
      roomNumber: '201',
      floor: 2,
      type: 'single',
      capacity: 1,
      occupiedCount: 0,
      amenities: ['WiFi', 'AC', 'Attached Bath'],
      status: 'available',
      pricePerMonth: 12000,
    },
  ]);
  console.log('Sample rooms created');
}

console.log('Seed complete');
process.exit(0);
