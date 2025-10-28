import mongoose from 'mongoose';

const fileSchema = new mongoose.Schema(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'File', default: null },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    type: { type: String, enum: ['file', 'folder'], required: true },
    content: { type: String, default: '' },
    path: { type: String, required: true }
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

fileSchema.index({ projectId: 1, path: 1 }, { unique: true });

fileSchema.pre('validate', function (next) {
  if (this.type === 'file' && (this.content === undefined || this.content === null)) {
    this.invalidate('content', 'Content is required for files');
  }
  if (this.type === 'folder') {
    this.content = '';
  }
  next();
});

export const File = mongoose.model('File', fileSchema);
