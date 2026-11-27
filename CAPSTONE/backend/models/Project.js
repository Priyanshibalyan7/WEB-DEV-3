const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, maxlength: 3000 },
  budget: { type: Number, required: true, min: [1, 'Budget must be positive'] },
  skills: [{ type: String, trim: true }],
  deadline: { type: Date, required: true },
  status: { type: String, enum: ['open', 'in_progress', 'completed'], default: 'open' },
  hiredFreelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

projectSchema.index({ status: 1, createdAt: -1 });
projectSchema.index({ title: 'text', description: 'text', skills: 'text' });

module.exports = mongoose.model('Project', projectSchema);
