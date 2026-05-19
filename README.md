# Pitchly

Agency campaign management platform with role-based access for owners, members, and clients.

## Stack

- **Frontend:** React, Vite, Tailwind CSS, shadcn/ui, React Router, Framer Motion, Axios
- **Backend:** Node.js, Express, MongoDB, Mongoose, JWT, bcrypt

## Project Structure

```
pitchly/
├── frontend/     # React + Vite app
├── backend/      # Express API
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your MONGO_URI and JWT_SECRET
npm install
npm run dev
```

API runs at `http://localhost:5000`

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`

## API Endpoints (Phase 1)

| Method | Endpoint              | Description        |
|--------|-----------------------|--------------------|
| POST   | `/api/v1/auth/register` | Register agency  |
| POST   | `/api/v1/auth/login`    | Login            |
| GET    | `/api/v1/auth/me`       | Current user     |

## Phase 1 Testing

Use Thunder Client or curl:

1. `POST /api/v1/auth/register` — body: `{ agencyName, ownerName, email, password }`
2. `POST /api/v1/auth/login` — body: `{ email, password }`
3. `GET /api/v1/auth/me` — header: `Authorization: Bearer <token>`
4. `GET /api/v1/auth/me` without token → 401
5. `GET /api/v1/auth/me` with invalid token → 401
