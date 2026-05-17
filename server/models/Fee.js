import mongoose from 'mongoose';

// Define the schema (blueprint) for the Fee document in the database
const feeSchema = new mongoose.Schema(
  {
    // studentId holds a reference to a document in the 'Student' collection.
    // It is stored as a MongoDB ObjectId and acts as a foreign key.
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
    
    // The billing month for the invoice (e.g. 'April', 'May')
    month: { type: String, required: true },
    
    // The billing year for the invoice (e.g. 2026)
    year: { type: Number, required: true },
    
    // The amount in INR to be billed
    amount: { type: Number, required: true },
    
    // Status can only be one of the specified enum values, defaulting to 'pending'
    status: {
      type: String,
      enum: ['paid', 'pending', 'overdue'],
      default: 'pending',
    },
    
    // The date and time when the payment was successfully recorded
    paymentDate: { type: Date },
    
    // Payment mode selected, restricted to specific enums
    paymentMethod: {
      type: String,
      enum: ['cash', 'online', 'UPI'],
    },
    
    // Unique transaction receipt identifier generated upon successful payment
    receiptNumber: { type: String, default: '' },
  },
  { 
    // Automatically adds 'createdAt' and 'updatedAt' ISO timestamps to every document
    timestamps: true 
  }
);

// Register the Mongoose Model so it is available globally to perform DB queries
const Fee = mongoose.model('Fee', feeSchema);
export default Fee;
