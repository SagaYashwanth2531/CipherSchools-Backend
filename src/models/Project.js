import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    description: { type: String, default: '' }
  },
  { timestamps: true }
);

projectSchema.index({ userId: 1, name: 1 });

export const Project = mongoose.model('Project', projectSchema);
