const mongoose = require('mongoose');

const BreakSchema = new mongoose.Schema({
  breakStart: { type: Date },
  breakEnd:   { type: Date, default: null },
}, { _id: false });

const AttendanceSchema = new mongoose.Schema({
  user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date:       { type: String, required: true },
  checkIn:    { type: Date, default: null },
  checkOut:   { type: Date, default: null },
  breaks:     [BreakSchema],
  isCheckedIn:{ type: Boolean, default: false },
  isOnBreak:  { type: Boolean, default: false },
}, { timestamps: true });

AttendanceSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);
