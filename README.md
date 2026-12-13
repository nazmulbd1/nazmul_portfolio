# Nazmul Sheikh Nahid — Portfolio

Full-stack developer portfolio built with **Next.js (App Router)** on the frontend and **Express.js + MongoDB** on the backend, including an admin dashboard for managing projects, skills, profile details, file uploads, and contact messages.

## Live Links

- **Portfolio (Frontend):** https://nazmul-portfolio-three.vercel.app
- **Admin Dashboard:** https://nazmul-portfolio-three.vercel.app/admin
- **Backend API Health:** https://nazmul-portfolio-api.onrender.com/api/health

## Architecture

- **`frontend/`** — Next.js 16, React 19, Tailwind CSS v4, React Three Fiber, GSAP, Lenis.
  - Uses Next.js Cache Components (`"use cache"` + `cacheTag`) and an on-demand `/api/revalidate` webhook for instant updates when content changes in the admin panel.
- **`backend/`** — Express 5 REST API, Mongoose (MongoDB Atlas), JWT admin authentication, Nodemailer email notifications, Multer / Cloudinary uploads, and `express-rate-limit`.
- **`render.yaml`** — Render Blueprint configuration for deploying `backend/` as a Node web service.

## Local Development

### 1. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm run dev
```

### 2. Frontend
```bash
cd frontend
npm install
# Create .env.local with NEXT_PUBLIC_API_URL and REVALIDATE_SECRET
npm run dev
```

## Deployment

- **Backend (Render):** Deployed from `backend/` (`npm install` / `npm start`, health check `/api/health`).
- **Frontend (Vercel):** Deployed from `frontend/` with `NEXT_PUBLIC_API_URL`, `API_URL`, and `REVALIDATE_SECRET`.
