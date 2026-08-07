# PSSMS - Parking Space Sales Management System

A full-stack web app to manage parking slots, cars, parking records and payments. Built with React + Vite + Tailwind (frontend) and Node.js + Express + MySQL (backend), JWT auth, jsPDF reports.

## Project Structure

```
Herve_YourLastName_PSSMS_National_Practical_Exam_2025/
├── backend-project/
└── frontend-project/
```

## 1. Database Setup (MySQL)

1. Open MySQL Workbench or `mysql` CLI.
2. Run the file `backend-project/database/schema.sql`. It creates the database `pssms_db`, all tables, and inserts a default admin user.

```bash
mysql -u root -p < backend-project/database/schema.sql
```

Default login:
- Username: `admin`
- Password: `Admin@123`

## 2. Backend Setup

```bash
cd backend-project
npm install
```

Open `.env` and set your MySQL password and a JWT secret:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=pssms_db
JWT_SECRET=change_this_to_a_long_random_string
```

Run the server:

```bash
npm run dev
```

The API runs on `http://localhost:5000`.

## 3. Frontend Setup

In a NEW terminal:

```bash
cd frontend-project
npm install
npm run dev
```

Open the URL shown (usually `http://localhost:5173`). Login with `admin / Admin@123`.

## Features
- JWT login / logout with session persistence
- Manage Parking Slots, Cars
- Record car entry → automatically marks slot Occupied
- Record car exit → automatically computes duration & amount (500 Rwf / hour, min 1 hour) and frees the slot
- Full CRUD on Parking Records
- Payments list
- PDF reports: daily payments report + individual bill (jsPDF + autotable)

## Submission Note
Rename the root folder `Herve_YourLastName_PSSMS_National_Practical_Exam_2025` by replacing `YourLastName` with your real last name before zipping for submission.
