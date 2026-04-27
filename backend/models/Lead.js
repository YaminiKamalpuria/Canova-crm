const mongoose = require('mongoose');

const LeadSchema = new mongoose.Schema({
  name:          { type: String, required: true },
  email:         { type: String, required: true },
  source:        { type: String, default: 'Referral' },
  date:          { type: Date,   default: Date.now },
  location:      { type: String, default: '' },
  language:      { type: String, default: 'English', trim: true },
  assignedTo:    { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status:        { type: String, enum: ['Ongoing','Closed','Pending'], default: 'Ongoing' },
  type:          { type: String, default: '-' },
  scheduledDate: { type: Date,   default: null },
  phone:         { type: String, default: '' },
}, { timestamps: true });

// Indexes for faster reads
LeadSchema.index({ assignedTo: 1 });
LeadSchema.index({ language: 1 });
LeadSchema.index({ status: 1 });
LeadSchema.index({ name: 'text', email: 'text' }, { default_language: 'english', language_override: 'dummy' });

module.exports = mongoose.model('Lead', LeadSchema);