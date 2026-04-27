const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const UserSchema = new mongoose.Schema({
  firstName:         { type: String, required: true },
  lastName:          { type: String, required: true },
  email:             { type: String, required: true, unique: true, lowercase: true },
  password:          { type: String, required: true },
  role:              { type: String, enum: ['admin','employee'], default: 'admin' },
  employeeId:        { type: String, default: '' },
  location:          { type: String, default: '' },
  preferredLanguage: { type: String, default: 'English' },
  isActive:          { type: Boolean, default: true },
  assignedLeadsCount:{ type: Number,  default: 0 },
  closedLeadsCount:  { type: Number,  default: 0 },
}, { timestamps: true });

UserSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

UserSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', UserSchema);
