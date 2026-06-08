# TaskFlow — Auth & Task Management API

A production-ready REST API with JWT authentication, role-based access control, and task management. Built with **Node.js + Express + MongoDB** and a **React + Tailwind** frontend.

## Features

- **JWT Auth** — Register, login, refresh token rotation, logout
- **Role-Based Access** — `user` and `admin` roles with middleware guards
- **Task CRUD** — Create, read, update, delete with filtering and pagination
- **Admin Panel** — User management, role assignment, platform stats
- **API Versioning** — All endpoints under `/api/v1/`
- **Swagger Docs** — Interactive API docs at `/api-docs`
- **Security** — Helmet, CORS, rate limiting, NoSQL injection sanitization, bcrypt (cost 12)
- **Validation** — `express-validator` on all inputs with descriptive errors
- **Logging** — Winston with rotating file logs
- **Docker** — Full `docker-compose` for one-command startup

---

## Quick Start

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or [Atlas](https://www.mongodb.com/atlas))

### 1. Backend

```bash
cd backend
npm install

# Copy and configure environment
cp .env.example .env
# Edit .env — set MONGO_URI, JWT_SECRET, JWT_REFRESH_SECRET

# Seed demo data (optional)
node scripts/seed.js

# Start dev server
npm run dev
```

Server starts at **http://localhost:5000**
API Docs at **http://localhost:5000/api-docs**

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

App starts at **http://localhost:5173**

---

## Docker (one command)

```bash
# From project root
docker-compose up --build
```

---

## API Reference

### Auth Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/v1/auth/register` | ❌ | Register new user |
| POST | `/api/v1/auth/login` | ❌ | Login, get tokens |
| POST | `/api/v1/auth/refresh` | ❌ | Refresh access token |
| POST | `/api/v1/auth/logout` | ✅ | Logout, revoke refresh token |
| GET | `/api/v1/auth/me` | ✅ | Get current user |

### Task Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/v1/tasks` | ✅ | List tasks (filter, paginate) |
| POST | `/api/v1/tasks` | ✅ | Create task |
| GET | `/api/v1/tasks/:id` | ✅ | Get task by ID |
| PUT | `/api/v1/tasks/:id` | ✅ | Update task |
| DELETE | `/api/v1/tasks/:id` | ✅ | Delete task |

### Admin Endpoints (admin only)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/admin/stats` | Platform stats |
| GET | `/api/v1/admin/users` | List all users |
| GET | `/api/v1/admin/users/:id` | Get user |
| PATCH | `/api/v1/admin/users/:id/role` | Update user role |
| DELETE | `/api/v1/admin/users/:id` | Delete user + tasks |
| GET | `/api/v1/admin/tasks` | All tasks (all users) |

---

## Database Schema

```
users
  _id, name, email (unique), password (hashed), role, refreshTokens[], isActive, timestamps

tasks
  _id, title, description, status (todo|in-progress|done), priority (low|medium|high),
  dueDate, user (→ users._id), timestamps
  Indexes: (user, status), (user, priority), (user, createdAt)
```

---

## Security Practices

| Practice | Implementation |
|---|---|
| Password hashing | bcrypt with cost factor 12 |
| JWT access token | 15-minute expiry |
| Refresh token rotation | New refresh token on every refresh (old invalidated) |
| Rate limiting | 200 req/15min global; 15 req/15min on auth routes |
| NoSQL injection | `express-mongo-sanitize` on all requests |
| HTTP security headers | `helmet` middleware |
| Input validation | `express-validator` on all endpoints |
| CORS | Restricted to `CLIENT_URL` origin |

---

## Demo Credentials (after seeding)

```
Admin:  admin@example.com  /  Admin@123456
User:   john@example.com   /  Password123
```

---

## Project Structure

```
backend/
├── src/
│   ├── config/       # DB, Swagger, Logger
│   ├── controllers/  # Auth, Task, Admin
│   ├── middleware/   # Auth guard, Error handler, Validator
│   ├── models/       # User, Task (Mongoose)
│   ├── routes/v1/    # Versioned route definitions
│   ├── utils/        # AppError, catchAsync, tokens
│   └── app.js        # Express app setup
├── scripts/          # Seed script
└── server.js         # Entry point

frontend/
├── src/
│   ├── api/          # Axios instance + endpoint modules
│   ├── components/   # Navbar, TaskCard, TaskModal, ProtectedRoute
│   ├── context/      # AuthContext (JWT + user state)
│   └── pages/        # Login, Register, Dashboard, AdminPanel
```

See [SCALABILITY.md](./SCALABILITY.md) for production scaling notes.
