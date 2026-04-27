const express = require('express');
const router  = express.Router();
const multer  = require('multer');
const fs      = require('fs');
const path    = require('path');
const Lead    = require('../models/Lead');
const User    = require('../models/User');
const { protect } = require('../middleware/auth');

const upload = multer({ dest: path.join(__dirname, '../uploads/') });

// assign lead to best matching employee
const assignLead = async (language) => {
  const lang = (language || 'English').trim().toLowerCase();
  
  // Get all active employees with capacity
  const employees = await User.find({
    role: 'employee',
    isActive: true,
    assignedLeadsCount: { $lt: 3 },
  }).sort({ assignedLeadsCount: 1 });

  if (!employees.length) return null;

  // Find language match manually 
  const match = employees.find(
    e => (e.preferredLanguage || '').trim().toLowerCase() === lang
  );

  return match || employees[0];
};

// GET /api/leads
router.get('/', protect, async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const query = {};
    if (search) query.$or = [
      { name:  { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
    ];
    if (req.user.role === 'employee') query.assignedTo = req.user._id;

    const [leads, total] = await Promise.all([
      Lead.find(query)
        .populate('assignedTo', 'firstName lastName employeeId')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(Number(limit)),
      Lead.countDocuments(query),
    ]);
    res.json({ leads, total, page: Number(page), pages: Math.ceil(total / limit) || 1 });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/leads
router.post('/', protect, async (req, res) => {
  try {
    const { name, email, source, date, location, language, phone } = req.body;
    if (!name || !email) return res.status(400).json({ message: 'Name and email required' });  
    const lead = new Lead({ name, email, source, date, location, language: language || 'English', phone });
    const emp  = await assignLead(language || 'English');
    if (emp) {
      lead.assignedTo = emp._id;
      await User.findByIdAndUpdate(emp._id, { $inc: { assignedLeadsCount: 1 } });
    }
    await lead.save();

    const populated = await lead.populate('assignedTo', 'firstName lastName employeeId');
    res.status(201).json(populated);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/leads/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const lead = await Lead.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('assignedTo', 'firstName lastName employeeId');
    if (!lead) return res.status(404).json({ message: 'Lead not found' });
    res.json(lead);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/leads/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    await Lead.findByIdAndDelete(req.params.id);
    res.json({ message: 'Deleted' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/leads/upload-csv
router.post('/upload-csv', protect, upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

  try {
    const content = fs.readFileSync(req.file.path, 'utf8');
    try { fs.unlinkSync(req.file.path); } catch(_) {}

    // Parse CSV manually — no external library
    const lines = content.replace(/\r/g, '').split('\n').filter(l => l.trim());
    if (lines.length < 2) return res.status(400).json({ message: 'CSV is empty' });

    // Parse headers
    const headers = lines[0].split(',').map(h => h.trim().replace(/^\uFEFF/, ''));

    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const vals = lines[i].split(',').map(v => v.trim());
      const row = {};
      headers.forEach((h, idx) => { row[h] = vals[idx] || ''; });
      if (row.Name && row.Email) rows.push(row);
    }

    if (rows.length === 0) return res.status(400).json({ message: 'No valid rows found' });

    const leads = await Promise.all(rows.map(async (row) => {
      const language = (row.Language || 'English').trim();
      const emp = await assignLead(language);
      const lead = {
        name: row.Name, email: row.Email,
        source: row.Source || 'Referral',
        date: row.Date ? new Date(row.Date) : new Date(),
        location: row.Location || '',
        language,
      };
      if (emp) {
        lead.assignedTo = emp._id;
        await User.findByIdAndUpdate(emp._id, { $inc: { assignedLeadsCount: 1 } });
      }
      return lead;
    }));

    const inserted = await Lead.insertMany(leads, { ordered: false });
    res.json({ inserted: inserted.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
