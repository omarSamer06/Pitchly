# Pitchly

Pitchly is an agency campaign management platform for owners, team members, and clients — campaigns, deliverables, invoicing, client portal, AI tools, and an owner dashboard in one workspace.

**Live demo:** _Coming soon_

**Demo credentials (after running the seeder):**

| Role   | Email               | Password    |
|--------|---------------------|-------------|
| Owner  | `owner@pitchly.dev` | `Demo@1234` |
| Client | `client@pitchly.dev`| `Demo@1234` |

---

## Features

- **Authentication** — Agency registration, JWT login, role-based access (owner, member, client)
- **Clients** — CRUD, search, portal access, portal user invites
- **Team** — Invite and manage agency members
- **Campaigns** — Create campaigns, assign team, deadline risk (computed at read time), status tabs
- **Deliverables** — Kanban board, file uploads (Cloudinary), comments (agency + client visibility)
- **Client portal** — Campaign view, deliverable review/approval, invoices, Stripe pay links
- **Invoicing** — Line items, send via SendGrid, Stripe checkout, webhooks, mark paid
- **AI assistant** — Groq-powered pitch writer, copy generator, campaign report, risk advisor, chat (SSE)
- **Owner dashboard** — Stats, revenue chart, activity feed, team workload, at-risk campaigns
- **Polish** — Skeleton loaders, empty states, error boundary, 404 page, rate-limited auth

---

## Tech stack

### Frontend

- React 19 + Vite
- Tailwind CSS 4 + shadcn/ui
- React Router, Axios, Framer Motion, Recharts, Sonner

### Backend

- Node.js + Express
- MongoDB + Mongoose
- JWT + bcrypt
- Cloudinary, Stripe, SendGrid, Groq

---

## Local setup

### Prerequisites

- Node.js 18+
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Clone and install

```bash
git clone <your-repo-url>
cd Pitchly

cd backend && npm install
cd ../frontend && npm install
```

### 2. Environment variables

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**`backend/.env`** — set at minimum:

- `MONGO_URI` — MongoDB connection string
- `JWT_SECRET` — long random secret

Optional for full feature testing: Cloudinary, Stripe, SendGrid, `GROQ_API_KEY`, `FRONTEND_URL`.

**`frontend/.env`**:

- `VITE_API_URL=http://localhost:5000/api/v1`

### 3. Seed demo data (optional)

```bash
cd backend
npm run seed
```

Creates **Pixel Studio** with campaigns, deliverables, invoices, team members, and portal users.

### 4. Run

```bash
# Terminal 1 — API (port 5000)
cd backend
npm run dev

# Terminal 2 — App (port 5173)
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) and sign in with `owner@pitchly.dev` / `Demo@1234`.

---

## API base URL

`http://localhost:5000/api/v1`

Thunder Client collections live in `backend/thunder-client/` (phases 4–7).

---

## Project structure

```
Pitchly/
├── frontend/          # React app
├── backend/           # Express API
│   └── src/scripts/   # seed.js
└── README.md
```
