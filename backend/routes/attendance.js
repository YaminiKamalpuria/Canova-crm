const express    = require('express');
const router     = express.Router();
const Attendance = require('../models/Attendance');
const { protect } = require('../middleware/auth');

const todayStr = () => new Date().toISOString().split('T')[0];

router.get('/today', protect, async (req, res) => {
  try {
    const rec = await Attendance.findOne({ user: req.user._id, date: todayStr() });
    res.json({ attendance: rec || null });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get('/history', protect, async (req, res) => {
  try {
    const records = await Attendance.find({ user: req.user._id }).sort({ date: -1 }).limit(10);
    res.json({ records });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/checkin', protect, async (req, res) => {
  try {
    const date = todayStr();
    let rec = await Attendance.findOne({ user: req.user._id, date });
    if (rec?.checkIn) return res.status(400).json({ message: 'Already checked in' });
    rec = await Attendance.findOneAndUpdate(
      { user: req.user._id, date },
      { checkIn: new Date(), isCheckedIn: true },
      { upsert: true, new: true }
    );
    res.json({ attendance: rec });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/checkout', protect, async (req, res) => {
  try {
    const rec = await Attendance.findOneAndUpdate(
      { user: req.user._id, date: todayStr(), isCheckedIn: true },
      { checkOut: new Date(), isCheckedIn: false },
      { new: true }
    );
    if (!rec) return res.status(400).json({ message: 'Not checked in' });
    res.json({ attendance: rec });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/break-start', protect, async (req, res) => {
  try {
    const rec = await Attendance.findOne({ user: req.user._id, date: todayStr() });
    if (!rec?.isCheckedIn) return res.status(400).json({ message: 'Not checked in' });
    if (rec.isOnBreak)     return res.status(400).json({ message: 'Already on break' });
    rec.breaks.push({ breakStart: new Date() });
    rec.isOnBreak = true;
    await rec.save();
    res.json({ attendance: rec });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post('/break-end', protect, async (req, res) => {
  try {
    const rec = await Attendance.findOne({ user: req.user._id, date: todayStr() });
    if (!rec?.isOnBreak) return res.status(400).json({ message: 'Not on break' });
    const last = rec.breaks[rec.breaks.length - 1];
    if (last) last.breakEnd = new Date();
    rec.isOnBreak = false;
    await rec.save();
    res.json({ attendance: rec });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
