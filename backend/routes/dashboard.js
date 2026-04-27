const express = require('express');
const router  = express.Router();
const Lead    = require('../models/Lead');
const User    = require('../models/User');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [unassigned, assignedThisWeek, activeSalespeople, totalLeads, closedLeads, employees] =
      await Promise.all([
        Lead.countDocuments({ assignedTo: null }),
        Lead.countDocuments({ createdAt: { $gte: weekAgo }, assignedTo: { $ne: null } }),
        User.countDocuments({ role: 'employee', isActive: true }),
        Lead.countDocuments({}),
        Lead.countDocuments({ status: 'Closed' }),
        User.find({ role: 'employee' }).select('-password').sort({ assignedLeadsCount: -1 }).limit(8),
      ]);

    const conversionRate = totalLeads > 0 ? Math.round((closedLeads / totalLeads) * 100) : 0;

    // last 14 days chart
    const days = Array.from({ length: 14 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (13 - i));
      return d.toISOString().split('T')[0];
    });
    const agg = await Lead.aggregate([
      { $match: { createdAt: { $gte: new Date(Date.now() - 14 * 86400000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    ]);
    const map = Object.fromEntries(agg.map(a => [a._id, a.count]));
    const analytics = days.map(d => ({ date: d, count: map[d] || 0 }));

    res.json({ stats: { unassigned, assignedThisWeek, activeSalespeople, conversionRate }, analytics, employees });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
