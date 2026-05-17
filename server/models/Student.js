import mongoose from 'mongoose';

// Define the schema (blueprint) for the Student profile document in the database
const studentSchema = new mongoose.Schema(
  {
    // userId holds a reference to the core User model (containing authentication credentials, name, email).
    // This connects their student profile directly to their login credentials.
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    
    // The academic course the student is enrolled in (e.g. 'B.Tech', 'M.Tech')
    course: { type: String, required: true },
    
    // The academic year (e.g., 1st, 2nd, etc. - between 1 and 6)
    year: { type: Number, required: true, min: 1, max: 6 },
    
    // Reference to the 'Room' document allocated to this student.
    // If null, it means no room has been assigned yet.
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
    
    // The overall fee status representing this student's combined outstanding dues
    feeStatus: {
      type: String,
      enum: ['paid', 'pending', 'overdue'],
      default: 'pending',
    },
    
    // The date the student checked into the hostel (defaults to current date)
    joinDate: { type: Date, default: Date.now },
    
    // The name of the student's parent or guardian
    guardianName: { type: String, default: '' },
    
    // The contact phone number of the student's guardian
    guardianPhone: { type: String, default: '' },
  },
  { 
    // Automatically adds 'createdAt' and 'updatedAt' ISO timestamps to every document
    timestamps: true 
  }
);

// Register the Mongoose Model so it is available globally to perform DB queries
const Student = mongoose.model('Student', studentSchema);
export default Student;
