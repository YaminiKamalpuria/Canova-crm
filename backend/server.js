const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cron = require('node-cron');
require('dotenv').config();

const app = express();

const allowedOrigins = [
  'http://localhost:3000',
  process.env.FRONTEND_URL,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // allow requests with no origin (mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json());

app.use('/api/auth',       require('./routes/auth'));
app.use('/api/leads',      require('./routes/leads'));
app.use('/api/employees',  require('./routes/employees'));
app.use('/api/dashboard',  require('./routes/dashboard'));
app.use('/api/settings',   require('./routes/settings'));
app.use('/api/attendance', require('./routes/attendance'));

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Cron: auto-assign unassigned leads every hour
cron.schedule('0 * * * *', async () => {
  try {
    const Lead = require('./models/Lead');
    const User = require('./models/User');
    const unassigned = await Lead.find({ assignedTo: null });
    if (!unassigned.length) return;

    await Promise.all(unassigned.map(async (lead) => {
      const lang = (lead.language || 'English').trim().toLowerCase();
      const employees = await User.find({
        role: 'employee',
        isActive: true,
        assignedLeadsCount: { $lt: 3 },
      }).sort({ assignedLeadsCount: 1 });

      const emp = employees.find(
        e => (e.preferredLanguage || '').trim().toLowerCase() === lang
      ) || employees[0] || null;

      if (!emp) return;
      lead.assignedTo = emp._id;
      lead.status = 'Ongoing';
      await Promise.all([
        lead.save(),
        User.findByIdAndUpdate(emp._id, { $inc: { assignedLeadsCount: 1 } })
      ]);
    }));
    console.log('[Cron] Auto-assigned', unassigned.length, 'leads');
  } catch(e) { console.error('[Cron] Error:', e.message); }
});

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('MongoDB connected');
    app.listen(process.env.PORT || 5000, () =>
      console.log(`Server running on port ${process.env.PORT || 5000}`)   );
  })
  .catch(err => { console.error('MongoDB error:', err.message); process.exit(1); });
