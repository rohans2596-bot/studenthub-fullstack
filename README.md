# StudentHub — Full Stack Student Management System

StudentHub is a full-stack student administration platform built with **React**, **Node.js**, **Express.js**, and **MySQL**. It enables administrators to register, search, filter, view, edit, and delete student records with real database persistence and full validation.

---

## Features

- **Live Administration Dashboard**: Dynamic metrics (Total Students, Active Students, Courses Represented, Recently Registered), course distribution breakdown, and recent activity—computed from live MySQL records.
- **Student Registration**: Controlled multi-section form with client-side and server-side validation, duplicate Student ID / Email detection, and loading/error feedback.
- **Student Directory & Search**: Debounced case-insensitive search across Student Name, Student ID, Email, and Course, plus Course, Academic Year, and Semester filters, sorting, pagination, and CSV export.
- **Edit & Safe Delete**: Modal-based editing (allowing unchanged Student ID/Email for the same record) and confirmation-gated deletion.
- **Student Profile View**: Dedicated detail view fetching accurate records from `GET /api/students/:id`.
- **Responsive Design**: Dark navy sidebar with mobile drawer navigation, desktop tables, and mobile card layouts tested across desktop, laptop, tablet, and mobile viewports.

---

## Technology Stack

- **Frontend**: React 18, Vite, JavaScript (ES Modules), CSS3, Lucide Icons
- **Backend**: Node.js, Express.js, `express-validator`, `cors`, `dotenv`
- **Database**: MySQL 8 (`mysql2` connection pooling, parameterized SQL queries)
- **API Testing**: Postman Collection (`postman/StudentHub_API.postman_collection.json`)

---

## System Architecture

```
[ React Frontend (Vite) ]
        │
        │  HTTP / JSON (fetch via frontend/src/services/api.js)
        ▼
[ Express REST API (Node.js) ]
        │  Routes -> Validators -> Controllers -> Services
        │  Parameterized SQL (mysql2/promise pool)
        ▼
[ MySQL Database (studenthub_db.students) ]
```

---

## Project Folder Structure

```
studenthub/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── index.html
├── backend/
│   ├── src/
│   │   ├── config/database.js
│   │   ├── controllers/studentController.js
│   │   ├── routes/studentRoutes.js
│   │   ├── middleware/
│   │   ├── validators/studentValidator.js
│   │   ├── services/studentService.js
│   │   ├── app.js
│   │   └── server.js
│   ├── database/schema.sql
│   ├── .env.example
│   └── package.json
├── docs/
│   └── API_DOCUMENTATION.md
├── postman/
│   └── StudentHub_API.postman_collection.json
├── .gitignore
├── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ and **npm**
- **MySQL Server** 8.0+ (or MySQL Workbench)

---

## Setup & Installation

### 1. MySQL Database Setup
Open MySQL Workbench or the MySQL CLI and execute `backend/database/schema.sql`:

```bash
mysql -u root -p < backend/database/schema.sql
```

This creates the `studenthub_db` database and the `students` table with unique constraints and search indexes.

### 2. Backend Setup
```bash
cd backend
npm install
cp .env.example .env
```
Edit `backend/.env` with your MySQL credentials:
```env
PORT=5000
NODE_ENV=development
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=studenthub_db
DB_PORT=3306
CORS_ORIGIN=http://localhost:5173
```
Start the backend:
```bash
npm run dev
```
Verify health at `http://localhost:5000/api/health`.

### 3. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env
```
Ensure `frontend/.env` points to your backend API:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```
Start the frontend:
```bash
npm run dev
```
Open `http://localhost:5173` in your browser.

---

## API & Postman Testing

- Full endpoint reference: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md)
- Import `postman/StudentHub_API.postman_collection.json` into Postman.
- Set `baseUrl` (default `http://localhost:5000/api`) and run the collection to verify health, CRUD, search, duplicate checks, and validation responses.

---

## Deployment Guide

### Database (Managed MySQL)
Provision a managed MySQL instance (e.g., Railway, Aiven, AWS RDS, or PlanetScale-compatible MySQL) and run `backend/database/schema.sql` against it. Note the host, port, username, password, and database name.

### Backend (Render / Railway / Fly.io)
1. Deploy the `backend/` directory.
2. Set environment variables: `PORT`, `NODE_ENV=production`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`, and `CORS_ORIGIN=https://your-frontend-domain.vercel.app`.
3. Start command: `npm start`.

### Frontend (Vercel / Netlify)
1. Deploy the `frontend/` directory.
2. Build command: `npm run build`, Output directory: `dist`.
3. Set environment variable `VITE_API_BASE_URL=https://your-backend-domain.com/api`.

---

## Troubleshooting

- **503 Database Service Unavailable**: Verify the MySQL service is running, `DB_PASSWORD` in `backend/.env` is correct, and `schema.sql` has been executed.
- **CORS Error**: Ensure `CORS_ORIGIN` in `backend/.env` matches the exact frontend origin (e.g., `http://localhost:5173`).
- **Frontend Connection Error**: Confirm the Express server is running on port `5000` and `VITE_API_BASE_URL` is configured properly.
