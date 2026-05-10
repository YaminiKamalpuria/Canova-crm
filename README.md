# Canova CRM

A production-grade, full stack CRM (Customer Relationship Management) application built with the MERN stack. Designed for small sales teams to manage leads, track employee performance, and automate lead assignment — with separate dashboards for admins and employees.

🔗 **[Live Demo](https://canova-crm-zeta.vercel.app)** · **[GitHub Repo](https://github.com/YaminiKamalpuria/canova-crm)**

---

## Features

### 🔐 Auth & Access Control
- JWT-based authentication with secure login/logout
- Role-Based Access Control (RBAC) — **Admin** and **Employee** roles
- Admins see all leads and employees; employees see only their assigned leads

### 📋 Lead Management
- Full CRUD — create, view, update, delete leads
- Search leads by name or email with paginated results
- Bulk import leads via **CSV upload** (custom parser, no external library)
- Each lead stores: name, email, phone, source, language, location, status, scheduled date

### 🤖 Algorithmic Lead Auto-Assignment
- On lead creation, the system automatically assigns it to the best-matching active employee
- Matching logic: preferred language match → least loaded employee (fewest assigned leads, max 3 per employee)
- **Hourly cron job** (`node-cron`) re-processes any unassigned leads automatically

### 📊 Analytics Dashboard
- Live stats: unassigned leads, leads assigned this week, active salespeople, overall conversion rate
- **14-day lead trend chart** built with Recharts and MongoDB aggregation pipelines
- Top employee leaderboard (sorted by assigned leads)

### 🏢 Employee Management (Admin)
- Add, view, and manage employees
- Track `assignedLeadsCount` and `closedLeadsCount` per employee

### 🕐 Attendance Tracking (Employee)
- Employees can check in / check out for the day
- Break tracking — start and end breaks with timestamps
- Attendance history (last 10 records)

### 📱 Responsive Design
- Separate desktop and mobile layouts with adaptive navigation

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, React Router v7, Recharts, Axios, CSS Modules |
| Backend | Node.js, Express.js 5, REST API, MVC Architecture |
| Database | MongoDB, Mongoose ODM, Aggregation Pipelines, Indexes |
| Auth | JWT (jsonwebtoken), bcryptjs |
| Automation | node-cron (hourly lead assignment) |
| File Handling | Multer (CSV upload), custom CSV parser |
| Deployment | Vercel (frontend), cloud backend |

---

## Project Structure

```
canova-crm/
├── frontend/
│   ├── src/
│   │   ├── components/       # DesktopLayout, MobileLayout
│   │   ├── pages/
│   │   │   ├── desktop/      # Dashboard, Leads, Employees, Settings
│   │   │   └── mobile/       # Home, Leads, Schedule, Profile
│   │   ├── context/          # AuthContext (global auth state)
│   │   └── utils/            # API helper (axios instance)
│   └── package.json
└── backend/
    ├── models/               # User, Lead, Attendance (Mongoose schemas)
    ├── routes/               # auth, leads, employees, dashboard, attendance, settings
    ├── middleware/            # JWT auth guard (protect)
    ├── uploads/              # Temp CSV storage
    └── server.js             # Express app + cron job setup
```

---

## Getting Started

### Prerequisites
- Node.js >= 18
- MongoDB (local or Atlas)

### Installation

```bash
# Clone the repository
git clone https://github.com/YaminiKamalpuria/canova-crm.git
cd canova-crm
```

**Backend:**
```bash
cd backend
npm install
```

Create a `.env` file in `/backend`:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
PORT=5000
FRONTEND_URL=http://localhost:3000
```

```bash
npm run dev
```

**Frontend:**
```bash
cd frontend
npm install
npm start
```

App runs at `http://localhost:3000`

---

## Key Implementation Highlights

- **Lead auto-assignment engine** — priority queue approach: language match first, then load balancing across employees (max 3 leads per employee)
- **Cron automation** — `node-cron` runs every hour to assign any leads that slipped through without an available employee at creation time
- **MongoDB aggregation** — 14-day analytics built with `$group` + `$dateToString` pipeline for zero-overhead charting
- **Custom CSV parser** — bulk lead import without any external CSV library; handles BOM characters, trims whitespace, skips invalid rows
- **RBAC middleware** — single `protect` middleware guards all routes; role filtering applied at query level (employees only fetch their own leads)


