import mongoose from 'mongoose';

const dayMealsSchema = {
  breakfast: { type: String, default: '' },
  lunch: { type: String, default: '' },
  dinner: { type: String, default: '' },
};

const messSchema = new mongoose.Schema(
  {
    weekStartDate: { type: Date, required: true },
    schedule: {
      monday: dayMealsSchema,
      tuesday: dayMealsSchema,
      wednesday: dayMealsSchema,
      thursday: dayMealsSchema,
      friday: dayMealsSchema,
      saturday: dayMealsSchema,
      sunday: dayMealsSchema,
    },
    specialMeal: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

const Mess = mongoose.model('Mess', messSchema);
export default Mess;
