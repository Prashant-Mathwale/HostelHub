# HostelHub — Hostel Management System

Full-stack MERN hostel management with Admin and Student portals.

## Quick Start

### Prerequisites
- Node.js 18+
- [MongoDB Community Server](https://www.mongodb.com/try/download/community) installed (`mongod` in PATH)

### Backend (local MongoDB)
```powershell
# 1. Start MongoDB (once per PC restart)
npm run mongo

# 2. Server
cd server
npm install
npm run seed    # admin + sample rooms
npm run dev
```

Uses `mongodb://127.0.0.1:27017/hostel-db` — data stored in `data/db/`.

### Frontend
```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173

### Demo Login
- **Admin:** admin@hostel.com / admin123
- **Student:** Register at /register

## Features
- Students, Rooms, Fees, Complaints, Mess — full CRUD
- JWT auth, role-based routes
- Admin dashboard with charts (Recharts)
- Responsive UI (Tailwind CSS)
