# THOWFEEK.N — Dynamic Developer Portfolio

A full-stack, database-driven developer portfolio and separate Admin CMS built with **React + Vite + TypeScript + Tailwind CSS + Framer Motion** on the frontend and **Python FastAPI + MongoDB (Motor)** on the backend.

> **Tagline:** *Building Ideas. Developing Solutions. Creating Impact.*

---

## Architecture & Folder Structure

```text
portfolio/
├── backend/                     # Python FastAPI + MongoDB API & CMS
│   ├── app/
│   │   ├── main.py              # FastAPI entrypoint, CORS, static /uploads, lifespan
│   │   ├── config.py            # Environment settings (Pydantic BaseSettings)
│   │   ├── database.py          # Async Motor MongoDB client, indexes, serializers
│   │   ├── models.py            # Pydantic request/response schemas
│   │   ├── security.py          # scrypt password hashing + JWT auth dependency
│   │   ├── seed.py              # Safe idempotent initial portfolio seed & assets
│   │   ├── routes/
│   │   │   ├── public.py        # Public portfolio, projects, resume download, contact
│   │   │   ├── auth.py          # Admin login, logout, session check, password update
│   │   │   └── admin.py         # Protected CRUD & file uploads
│   │   └── utils/
│   │       ├── files.py         # Validated image & PDF uploads
│   │       └── email.py         # Optional SMTP contact notifications
│   ├── tests/
│   │   └── test_api.py          # FastAPI + MongoDB integration tests
│   ├── .env.example
│   ├── pytest.ini
│   └── requirements.txt
│
└── frontend/                    # React + Vite + TypeScript + Tailwind CSS
    ├── public/
    │   ├── favicon.svg
    │   ├── robots.txt
    │   └── sitemap.xml
    ├── src/
    │   ├── components/
    │   │   ├── admin/           # Modular Admin CMS editors
    │   │   ├── common/          # Motion primitives, backdrop, cursor glow, toasts
    │   │   ├── layout/          # Sticky Navbar & Footer
    │   │   └── portfolio/       # Hero, About, Skills, Projects, Activities, Education, Contact
    │   ├── context/             # ThemeContext (dark/light) & AuthContext
    │   ├── hooks/               # usePortfolio & useActiveSection
    │   ├── pages/
    │   │   ├── HomePage.tsx           # Public portfolio (/)
    │   │   ├── ProjectDetailPage.tsx  # Dedicated project view (/projects/:slug)
    │   │   ├── AdminLoginPage.tsx     # Separate Admin sign-in (/admin/login)
    │   │   └── AdminDashboardPage.tsx # Separate protected Admin CMS (/admin)
    │   ├── services/api.ts      # Typed REST client
    │   ├── styles/index.css     # Theme CSS variables & Tailwind utilities
    │   ├── types/portfolio.ts   # Shared TypeScript interfaces
    │   └── utils/icons.tsx      # Lucide icon resolver
    ├── .env.example
    ├── vercel.json              # SPA routing rewrites
    └── package.json
```

---

## MongoDB Collections

Created and indexed automatically on backend startup:
- `profiles` — Personal identity, hero text, rotating titles, about narrative, highlights, career objective, interests, configurable stats, and profile photo URL.
- `skills` — Categorized skills (`Programming`, `Frontend`, `Android`, `Backend`, `Database`, `Tools`, `Other`) with optional proficiency percentage (hidden when `null`).
- `projects` — Dynamic projects (`MARKET VIEW`, `NEXA AI`, `CAPTURE THE FLAG (CTF)`, and admin-created items) with status (`Completed`, `In Development`, `Learning / Ongoing`), technologies, thumbnails, and links.
- `activities` — Vertical timeline entries for hackathons, bootcamps, CTF, and entrepreneurship.
- `education` — University, degree, specialization, location, and status.
- `social_links` — Configurable GitHub, LinkedIn, Email, and custom links.
- `contact_messages` — Submitted contact form messages (`unread`, `read`, `archived`).
- `site_settings` — SEO title/description, contact copy, stats visibility toggle, and uploaded resume PDF path.
- `admin_users` — Admin accounts with salted `scrypt` password hashes.

---

## Local Development Setup

### Prerequisites
- **Node.js** 20+
- **Python** 3.11+
- **MongoDB** running locally (`mongodb://localhost:27017`) or a **MongoDB Atlas** connection string.

### 1. Backend Setup (`backend/`)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Edit backend/.env to set JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, and MONGODB_URI
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend API runs at `http://127.0.0.1:8000` (Swagger docs at `http://127.0.0.1:8000/docs`).

Run backend tests:
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### 2. Frontend Setup (`frontend/`)

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Frontend runs at `http://localhost:5173`.
- Public portfolio: `http://localhost:5173/`
- Separate Admin Login: `http://localhost:5173/admin/login`
- Separate Admin Dashboard: `http://localhost:5173/admin`

Production build:
```powershell
cd frontend
npm run build
```

---

## Admin Credentials & Security Notes

- Initial admin credentials are seeded from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` only if that email does not yet exist in `admin_users`.
- Always set a strong random `JWT_SECRET` and change `ADMIN_PASSWORD` before deploying to production.
- You can update the admin password at any time from **Admin Dashboard → Social & Settings → Change Admin Password**.
- Never commit `backend/.env` or `frontend/.env`.

---

## Deployment Guide

### Database (MongoDB Atlas)
1. Create a free MongoDB Atlas cluster.
2. Create a database user and allow network access from your backend host.
3. Copy the `mongodb+srv://...` connection string into `MONGODB_URI`.

### Backend (Render / Railway / Fly.io)
1. Deploy the `backend/` directory as a Python web service.
2. Build command: `pip install -r requirements.txt`
3. Start command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
4. Set environment variables:
   - `MONGODB_URI`
   - `MONGODB_DB_NAME`
   - `JWT_SECRET`
   - `ADMIN_EMAIL`
   - `ADMIN_PASSWORD`
   - `CORS_ORIGINS=https://your-vercel-domain.vercel.app`
   - Optional SMTP vars (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM`, `CONTACT_NOTIFY_TO`)

### Frontend (Vercel)
1. Import the repository in Vercel and set **Root Directory** to `frontend`.
2. `vercel.json` is already configured so client routes (`/admin`, `/admin/login`, `/projects/:slug`) resolve cleanly.
3. Set `VITE_API_BASE_URL=https://your-backend-url.onrender.com`.
4. Deploy!
