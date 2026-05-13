const mongoose = require('mongoose');

const leadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  source: { type: String, default: '' },
  date: { type: Date, default: Date.now },
  location: { type: String, default: '' },
  language: { type: String, required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status: { type: String, enum: ['Ongoing', 'Closed'], default: 'Ongoing' },
  type: { type: String, enum: ['Hot', 'Warm', 'Cold', 'Scheduled', ''], default: '' },
  scheduledDate: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now }
});

leadSchema.index({ language: 1 });
leadSchema.index({ assignedTo: 1 });
leadSchema.index({ status: 1 });

module.exports = mongoose.model('Lead', leadSchema);
