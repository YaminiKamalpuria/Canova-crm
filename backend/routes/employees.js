const express = require('express');
const router  = express.Router();
const User    = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

// GET /api/employees
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const query = { role: 'employee' };
    if (search) query.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { email:     { $regex: search, $options: 'i' } },
    ];
    const [employees, total] = await Promise.all([
      User.find(query).select('-password').sort({ createdAt: -1 })
        .skip((page - 1) * limit).limit(Number(limit)),
      User.countDocuments(query),
    ]);
    res.json({ employees, total, page: Number(page), pages: Math.ceil(total / limit) || 1 });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/employees
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { firstName, lastName, email, location, preferredLanguage } = req.body;
    if (!firstName || !email) return res.status(400).json({ message: 'Name and email required' });

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ message: 'Email already registered' });

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const rand = (n) => Array.from({length:n}, () => chars[Math.floor(Math.random()*chars.length)]).join('');
    const empId = '#' + rand(5) + 'GH6J' + rand(2) + 'YT6';
    const user  = await User.create({
      firstName, lastName, email, password: 'Employee@123',
      role: 'employee', location: location || '',
      preferredLanguage: preferredLanguage || 'English',
      employeeId: empId,
    });
    const result = user.toObject();
    delete result.password;
    res.status(201).json(result);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/employees/:id
router.put('/:id', protect, adminOnly, async (req, res) => {
  try {
    const { firstName, lastName, location, preferredLanguage, isActive } = req.body;
    const emp = await User.findByIdAndUpdate(
      req.params.id,
      { firstName, lastName, location, preferredLanguage, isActive },
      { new: true, select: '-password' }
    );
    if (!emp) return res.status(404).json({ message: 'Not found' });
    res.json(emp);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/employees/:id
router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
