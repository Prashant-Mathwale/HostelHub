import mongoose from 'mongoose';

// Define the schema (blueprint) for the Room document in the database
const roomSchema = new mongoose.Schema(
  {
    // The visual identifier for the room (e.g. '101', '102') - must be unique
    roomNumber: { type: String, required: true, unique: true },
    
    // The floor level the room resides on (e.g. 1st floor, 2nd floor)
    floor: { type: Number, required: true },
    
    // The sharing classification of the room, limited to these options
    type: { type: String, enum: ['single', 'double', 'triple'], required: true },
    
    // The maximum student slots available in this room type (e.g. triple = 3 slots)
    capacity: { type: Number, required: true },
    
    // The current number of students occupied in this room (defaults to 0)
    occupiedCount: { type: Number, default: 0 },
    
    // An array list of amenities available (e.g. ['WiFi', 'AC', 'Study Table'])
    amenities: [{ type: String }],
    
    // The physical readiness status of the room
    status: {
      type: String,
      enum: ['available', 'full', 'maintenance'],
      default: 'available',
    },
    
    // The billing price in INR for this room per student per month
    pricePerMonth: { type: Number, required: true },
    
    // An array of references holding Student ObjectIds.
    // This allows us to easily populate the details of all roommates assigned to this room.
    assignedStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Student' }],
  },
  { 
    // Automatically adds 'createdAt' and 'updatedAt' ISO timestamps to every document
    timestamps: true 
  }
);

// Register the Mongoose Model so it is available globally to perform DB queries
const Room = mongoose.model('Room', roomSchema);
export default Room;
