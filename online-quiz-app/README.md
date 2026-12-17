# QuizMaster — Online Quiz Application (MERN Stack)

A full-stack **Online Quiz Application** built using **MongoDB, Express.js, React.js, and Node.js**. Designed with role-based authentication (`Student` and `Admin`), real-time timed quiz attempts, secure backend score evaluation, detailed answer reviews, result history, and an admin control center.

---

## Project Folder Structure

```text
online-quiz-app/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── components/         # Reusable UI components (Navbar, Sidebar, QuizCard, Modals, etc.)
│   │   ├── context/            # AuthContext & ToastContext
│   │   ├── pages/              # All 13 application pages
│   │   ├── services/           # Axios API client & endpoint wrappers
│   │   ├── utils/              # Formatters & constants
│   │   ├── App.jsx             # React Router routes & role guards
│   │   ├── main.jsx
│   │   └── index.css           # Blue/Purple/White responsive design system
│   ├── .env
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── server/                     # Node.js + Express backend
    ├── config/db.js            # MongoDB connection
    ├── controllers/            # Auth, Quiz, Result, and Admin controllers
    ├── middleware/             # JWT protect, adminOnly, error handler
    ├── models/                 # User, Quiz, and Result Mongoose schemas
    ├── routes/                 # REST API route definitions
    ├── seed/seedData.js        # Sample users, 7 category quizzes, and initial attempt
    ├── .env
    ├── .env.example
    ├── package.json
    └── server.js
```

---

## Key Features Implemented

### Student Features
- **Authentication:** Registration with validation, duplicate email protection, bcrypt password hashing, and JWT sessions.
- **Student Dashboard:** Personalized greeting, total quizzes, attempted count, average score, best score, recent results, and available quizzes.
- **Quiz Catalog & Filtering:** Filter quizzes by category (`JavaScript`, `React.js`, `Node.js`, `MongoDB`, `HTML`, `CSS`, `General Programming`), difficulty (`Easy`, `Medium`, `Hard`), and search text.
- **Timed Quiz Attempt:** One question at a time, 4 MCQ options, question navigator palette, answered/unanswered counters, Next/Previous navigation, live countdown timer with automatic submission at `00:00`, and post-submission re-entry lock.
- **Automatic Backend Evaluation & Review:** Scores, percentages, and time taken are computed securely on the backend without exposing `correctAnswer` before submission. Includes a **View Answers** breakdown.
- **Result History:** View all past quiz attempts, dates, percentages, and open detailed reports.
- **Topic-Wise Performance Analytics:** Interactive Bar Chart (subject comparison), Pie Chart (correct vs incorrect answers), and Line Graph (score progression over quizzes) built with Recharts, identifying strongest/weakest subjects and study suggestions across JavaScript, React, Node.js, MongoDB, HTML, and CSS.
- **Bookmark Questions & Practice Mode:** Bookmark/unbookmark questions during quiz attempts or answer reviews, persist bookmarks in MongoDB across sessions, inspect saved questions on **My Bookmarked Questions**, and launch an interactive practice mode.
- **Leaderboard & Ranking System:** Top 10 students podium & ranking table with the logged-in student's current rank, updated dynamically from MongoDB without exposing private user data.

### Admin Features
- **Admin Dashboard:** Real-time stats for total students, quizzes, questions, and attempts, plus category performance breakdown.
- **Manage Quizzes & Builder:** Create, edit, and delete quizzes (with confirmation modal), set duration/category/difficulty, and dynamically manage questions, 4 options, marks, and correct answers.
- **Manage Students & Results:** View registered students with performance metrics and inspect all student quiz attempts.

---

## Prerequisites

1. **Node.js** (v18 or higher) & **npm**
2. **MongoDB** (Local MongoDB Community Server or MongoDB Atlas connection string)

---

## Local Setup & Run Instructions

### 1. Configure Backend Environment
Open `server/.env` and update `MONGO_URI` if you are using MongoDB Atlas or a custom port:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/online_quiz_app
JWT_SECRET=online_quiz_app_super_secret_jwt_key_2026
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
```

### 2. Install Dependencies & Start Backend
```bash
cd server
npm install
npm run dev
```
> On first startup with an empty database, the server automatically seeds demo users and 7 sample quizzes (covering JavaScript, React.js, Node.js, MongoDB, HTML, CSS, and General Programming). You can also reset and re-seed anytime via `npm run seed`.

### 3. Install Dependencies & Start Frontend
Open a second terminal:
```bash
cd client
npm install
npm run dev
```
Open **http://localhost:5173** in your browser.

---

## Demo Accounts (Seeded Automatically)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Student** | `student@quizapp.com` | `Password@123` |
| **Admin** | `admin@quizapp.com` | `Password@123` |

*(You can also click the **Demo Student** or **Demo Admin** quick-fill buttons on the Login page.)*

---

## REST API Endpoints

- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- **Quizzes:** `GET /api/quizzes`, `GET /api/quizzes/:id`, `POST /api/quizzes`, `PUT /api/quizzes/:id`, `DELETE /api/quizzes/:id`
- **Results:** `POST /api/results`, `GET /api/results/user`, `GET /api/results/:id`
- **Analytics:** `GET /api/analytics/student`
- **Bookmarks:** `GET /api/bookmarks`, `POST /api/bookmarks/toggle`, `POST /api/bookmarks/evaluate`, `DELETE /api/bookmarks/:questionId`
- **Leaderboard:** `GET /api/leaderboard`
- **Admin:** `GET /api/admin/dashboard`, `GET /api/admin/students`, `GET /api/admin/results`
