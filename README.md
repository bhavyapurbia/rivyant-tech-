# Nexorvy — Technology Company Website & Project Management Platform

Nexorvy is a full-stack technology company website, public project showcase, and role-based project/team management platform built with **React, TypeScript, Tailwind CSS, Node.js, Express, and MongoDB**.

---

## Key Capabilities

- **Public Company Website**: Responsive sticky navigation, Clean Light & Midnight Dark themes with persistence, Services (DB-managed), Featured Projects, Why Nexorvy, 7-Step Process, Our Team, Editable Pricing Plans, Approved Testimonials, Contact Inquiry Form (saved to MongoDB + Admin notifications), Privacy Policy, and Terms.
- **Public Project Showcase & Live Sharing**: Admin can publish any project with a custom slug, public title/description, case study, gallery, live URL, approved GitHub link, team credits, and copyable share link (`/projects/:slug`). Private notes, budgets, client contact info, and unapproved updates are strictly excluded.
- **Secure Authentication & RBAC**: JWT authentication with HTTP-only cookies + Bearer token support, bcrypt password hashing, Helmet, CORS restrictions, rate limiting, and server-side role/status authorization.
- **Team Leader Registration & Approval Workflow**: Anyone can register via `/register-leader`. Accounts start as `pending` and cannot access internal dashboards until approved by Main Admin. Suspended or rejected accounts are immediately blocked server-side.
- **Main Admin Dashboard (`/admin`)**: Real DB-backed KPIs & charts, Project Management (CRUD, auto-generated `NXV-XXXX` IDs, archive, publish/unpublish), 9-Tab Project Workspace, Team Leader Approval/Suspension, Team Members, Clients, Services, Pricing Plans, Testimonials, Inquiries, Notifications, Settings, and Activity Logs.
- **Team Leader Dashboard (`/leader`)**: Scoped strictly to projects assigned to the logged-in leader. Includes Overview, My Projects, 9-Tab Project Workspace, Team Members, Kanban/List Task Management, Milestones, Project Updates, Protected Files, Notifications, and Profile.

---

## Project Structure

```text
nexorvy/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment & MongoDB connection
│   │   ├── controllers/     # Route handlers (auth, admin, leader, projects, tasks, files, public, notifications)
│   │   ├── middleware/      # JWT auth, RBAC, Zod validation, Multer upload, rate limiting, errors
│   │   ├── models/          # 14 Mongoose schemas with indexes
│   │   ├── routes/          # Modular REST API routers
│   │   ├── scripts/         # createAdmin.ts & development seed.ts
│   │   ├── services/        # Audit logging & notification services
│   │   ├── utils/           # Email (Nodemailer), storage abstraction, slugify, ApiError
│   │   ├── validators/      # Zod request validation schemas
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/               # Automated integration & security test suite
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable UI, charts, modals, publish modal, contact form
│   │   ├── context/         # ThemeContext, AuthContext, ToastContext
│   │   ├── layouts/         # PublicLayout, DashboardLayout
│   │   ├── pages/           # public/, admin/, leader/, shared/
│   │   ├── routes/          # ProtectedRoute
│   │   ├── services/        # Axios API client & asset URL helper
│   │   ├── types/           # TypeScript interfaces
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   ├── .env.example
│   ├── vercel.json
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

---

## Local Development Setup

### 1. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
```

Edit `backend/.env`:
- Set `MONGODB_URI` to your MongoDB Atlas or local MongoDB connection string (or set `USE_IN_MEMORY_DB=true` for quick local testing without an external MongoDB server).
- Set a strong `JWT_SECRET` (at least 32 characters).

Create your first Main Admin securely:
```bash
npm run create-admin
```
Or populate development sample data (only runs when `NODE_ENV !== 'production'`):
```bash
npm run seed
```

Run backend in development:
```bash
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173` and proxies `/api` and `/uploads` to `http://localhost:5000`.

### 3. Running Automated Tests

```bash
cd backend
npm test
```

---

## Email (SMTP) Configuration

Set the following variables in `backend/.env` to enable automated email notifications (leader registration, approval/rejection, project assignments, new inquiries):
- `SMTP_HOST` (e.g., `smtp.gmail.com`)
- `SMTP_PORT` (`587`)
- `SMTP_SECURE` (`false` for 587, `true` for 465)
- `SMTP_USER`
- `SMTP_PASS`
- `SMTP_FROM`
- `ADMIN_NOTIFICATION_EMAIL`

If SMTP credentials are omitted, the application continues operating normally and skips sending emails gracefully.

---

## Production Deployment (Vercel + Render + MongoDB Atlas)

### 1. MongoDB Atlas
1. Create a cluster in MongoDB Atlas.
2. Create a database user and allow network access (or Render outbound IPs / `0.0.0.0/0` with strong credentials).
3. Copy the connection string into `MONGODB_URI`.

### 2. Backend on Render
1. Create a new **Web Service** pointing to `nexorvy/backend`.
2. Build Command: `npm install && npm run build`
3. Start Command: `npm start`
4. Set Environment Variables:
   - `NODE_ENV=production`
   - `PORT=5000`
   - `MONGODB_URI=<your_atlas_uri>`
   - `JWT_SECRET=<64_char_random_secret>`
   - `CLIENT_URL=https://your-frontend.vercel.app`
   - `CORS_ORIGINS=https://your-frontend.vercel.app`
   - `COOKIE_SECURE=true`
   - `COOKIE_SAME_SITE=none` (for cross-domain cookies between Vercel and Render)
   - `INITIAL_ADMIN_NAME`, `INITIAL_ADMIN_EMAIL`, `INITIAL_ADMIN_PASSWORD` (used once when running `node dist/scripts/createAdmin.js` in Render Shell).
5. Run `node dist/scripts/createAdmin.js` once via the Render Shell to provision the initial Main Admin account.

### 3. Frontend on Vercel
1. Import the repository in Vercel with Root Directory set to `frontend`.
2. Build Command: `npm run build`
3. Output Directory: `dist`
4. Environment Variable:
   - `VITE_API_URL=https://your-backend.onrender.com/api`
5. `frontend/vercel.json` is preconfigured for React Router SPA rewrites.
