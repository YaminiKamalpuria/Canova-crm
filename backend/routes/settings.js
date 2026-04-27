const express = require('express');
const router  = express.Router();
const bcrypt  = require('bcryptjs');
const User    = require('../models/User');
const { protect } = require('../middleware/auth');

router.put('/profile', protect, async (req, res) => {
  try {
    const { firstName, lastName, password, confirmPassword } = req.body;
    const updates = {};
    if (firstName) updates.firstName = firstName;
    if (lastName)  updates.lastName  = lastName;
    if (password) {
      if (password !== confirmPassword)
        return res.status(400).json({ message: 'Passwords do not match' });
      updates.password = await bcrypt.hash(password, 10);
    }
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, select: '-password' });
    res.json({ user, message: 'Updated successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
