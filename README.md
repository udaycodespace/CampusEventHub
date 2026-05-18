<div align="center" style="padding: 80px 0; margin-bottom: 50px;">
  <img src="./frontend/src/assets/logo.png" width="380" style="display: block; margin: 0 auto;" alt="CampusEventHub Logo"/>
</div>

<p align="center">Most college event systems are a WhatsApp forward and a Google Form. We built something better.</p>

<p align="center">
  <img src="https://img.shields.io/badge/MERN%20Stack-Full%20Stack-20232A?style=for-the-badge&logo=mongodb&logoColor=4DB33D" />
  <img src="https://img.shields.io/badge/Infosys%20Springboard-Internship%206-0066CC?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Status-Active-22c55e?style=for-the-badge" />
  <img src="https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-0F172A?style=flat-square&logo=tailwindcss&logoColor=38BDF8" />
  <img src="https://img.shields.io/badge/Node.js-215732?style=flat-square&logo=node.js&logoColor=68A063" />
  <img src="https://img.shields.io/badge/Express-111111?style=flat-square&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-013220?style=flat-square&logo=mongodb&logoColor=4DB33D" />
  <img src="https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white" />
  <img src="https://img.shields.io/badge/Cloudinary-3448C5?style=flat-square&logo=cloudinary&logoColor=white" />
  <img src="https://img.shields.io/badge/Nodemailer-EA4335?style=flat-square&logo=gmail&logoColor=white" />
</p>

---

## 📖 About

College events are everywhere and organized nowhere. A fest announcement lives in someone's Instagram story. Registration is a Google Form. Attendance is a signature sheet. Nobody knows who showed up, who's waiting, or what actually happened.

**CampusEventHub** fixes that. It's a full-stack, multi-tenant inter-college event platform built on the MERN stack — students discover and register for events, college admins publish and manage them, and a superadmin governs the whole thing with approvals, analytics, and audit logs. Three roles. One platform. No more WhatsApp forwards.

> ℹ️ **Built during Infosys Springboard Internship 6**
> This project was developed as a collaborative full-stack initiative — from initial requirements through to production deployment — built around real-world architecture patterns and practical scalability concerns.

---

## 🌟 Overview

CampusEventHub is a production-ready event management platform that connects college organizers with students. Students discover events, register instantly, track their participation, and submit feedback. College admins create and manage events, approve registrations, track attendance in real time, and read feedback analytics. Superadmins govern the entire platform — approvals, analytics, audit logs, and compliance — across all colleges.

Everything runs on a responsive interface with dark mode across all three roles.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔐 **JWT authentication** | HttpOnly cookie-based auth with email verification and password reset |
| 🏫 **Multi-tenant architecture** | Complete college isolation — separate admins, events, students, and data per tenant |
| 📋 **Event lifecycle management** | Draft → Pending → Approved → Paused/Cancelled with staged update support |
| 🎫 **Intelligent waitlist** | Auto-promotes students when slots open, with confirmation workflows |
| 📊 **Role-based dashboards** | Custom dashboards for students, college admins, and superadmins with real-time metrics |
| 💬 **Event discussion & comments** | Threaded comments with pinning, likes, and official admin replies |
| ⭐ **Post-event feedback** | Rating system with analytics, moderation, and trend tracking |
| 📤 **CSV export** | Download registration data per event for offline analysis |
| 🖼️ **Media management** | Cloudinary-backed banner images with optimization and CDN delivery |
| 📧 **Email notifications** | Transactional emails via Nodemailer for verification, approvals, and event updates |
| 🛡️ **Audit logs** | Full trail of every superadmin and college admin action, with timestamps |

> 🎯 **How each role uses the platform**
>
> **Student:** Discover events → Register or join waitlist → Track attendance status → Submit feedback and comments.
>
> **College admin:** Create and manage events → Approve student registrations → Mark attendance in real time → Read feedback analytics.
>
> **Superadmin:** Approve colleges and admin accounts → Review events for compliance → Access platform-wide analytics → Maintain audit logs.

---

## 🎭 Roles & permissions

```
┌─────────────────────────────────────────────────────────┐
│                      SUPERADMIN                         │
│  Platform governance · College/admin approvals          │
│  Global event review · Analytics · Audit logs           │
├─────────────────────────────────────────────────────────┤
│                    COLLEGE ADMIN                        │
│  Create & manage events · Approve students              │
│  Track registrations · Mark attendance · View feedback  │
├─────────────────────────────────────────────────────────┤
│                       STUDENT                           │
│  Discover events · Register / join waitlist             │
│  Track participation · Submit feedback · Comment        │
└─────────────────────────────────────────────────────────┘
```

> 🔐 **Permissions & isolation**
>
> Students only see events from their own college — cross-college visibility is off by default. College admins manage their college exclusively and cannot access other colleges' data. Superadmins have platform-wide governance rights. Role-based middleware enforces these rules at every API endpoint.

---

## 🛠 Tech stack

### Backend

| Technology | Version | Purpose |
|---|---|---|
| **Node.js** | 18+ | Runtime with async/await support |
| **Express.js** | 4.x | REST API framework |
| **MongoDB + Mongoose** | 6.x | NoSQL database with schema validation |
| **JSON Web Tokens** | Latest | Stateless auth with HttpOnly cookies |
| **Cloudinary** | API v1 | Image storage, optimization, CDN delivery |
| **Bcrypt** | 5.x | Password hashing with 10 salt rounds |
| **Nodemailer** | Latest | Transactional email integration |

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| **React** | 18.x | Component-based UI with hooks and context |
| **Vite** | Latest | Fast build tool with HMR |
| **Tailwind CSS** | 3.x | Utility-first CSS with custom theme |
| **React Router** | 6.x | Client-side routing with protected routes |
| **Axios** | Latest | HTTP client with interceptors and caching |
| **Context API** | Built-in | Global state for auth and user data |

### Tooling

| Technology | Purpose |
|---|---|
| **ESLint + Prettier** | Linting, formatting, style enforcement |
| **Nodemon** | Auto-restart dev server on file changes |
| **PostCSS** | CSS transformations and vendor prefixes |
| **Git hooks** | Pre-commit checks with Husky (optional) |

---

## 📂 Folder structure

```
CampusEventHub/
├── frontend/                  # React + Vite + Tailwind CSS
│   ├── public/
│   └── src/
│       ├── api/               # Axios instance & API service functions
│       ├── assets/            # Images, icons, logo, static files
│       ├── components/        # Reusable UI (Navbar, Cards, Modals, Forms)
│       ├── pages/             # Route-level pages organized by role
│       ├── context/           # AuthContext, UserContext, global state
│       ├── hooks/             # Custom React hooks (useAuth, useFetch)
│       ├── App.jsx
│       └── main.jsx
│
├── backend/                   # Node.js + Express + MongoDB
│   └── src/
│       ├── config/            # Environment config, DB connection, Cloudinary setup
│       ├── controllers/       # Business logic per feature (Auth, Events, Users)
│       ├── middleware/        # Auth guard, role verification, error handler
│       ├── models/            # Mongoose schemas (User, Event, Registration, etc.)
│       ├── routes/            # API route definitions with version prefix
│       ├── utils/             # Helpers, email templates, validators
│       └── server.js          # Express app initialization
│
├── LICENSE
└── README.md
```

> 📁 **Architecture notes**
>
> The backend follows MVC strictly — controllers handle request/response, models define data structure, routes wire them together. The frontend uses component-based architecture with hooks for local state and context for global auth state.
>
> Keep all `.env` files out of version control. Add them to `.gitignore` and use `.env.example` as a template. Never commit secrets, API keys, or database credentials.

---

## 🚀 Getting started

### Prerequisites

- **Node.js 20+** — [nodejs.org](https://nodejs.org/), verify with `node --version`
- **npm 9+** — bundled with Node.js, verify with `npm --version`
- **MongoDB 4.4+** — local instance or [MongoDB Atlas](https://www.mongodb.com/atlas) free tier
- **Git 2.x** — [git-scm.com](https://git-scm.com/)
- **Cloudinary account** — free tier at [cloudinary.com](https://cloudinary.com)
- **SMTP email service** — Gmail with App Password, or SendGrid

> ⚠️ **Compatibility notes**
>
> Node.js 18+ is required for ES2020+ syntax (optional chaining, nullish coalescing). Older versions will throw syntax errors.
>
> On M1/M2 Macs, install MongoDB via Homebrew: `brew install mongodb-community`. On Windows, use WSL2 for better compatibility. Make sure your connection string uses the right protocol — `mongodb+srv://` for Atlas, `mongodb://` for local.

---

### Step 1 — Clone the repo

```bash
git clone https://github.com/springboardmentor212/CampusEventHub.git
cd CampusEventHub
```

> 📌 Fork before making changes if you plan to contribute back. Keep your fork synced with upstream to avoid conflicts.

---

### Step 2 — Create a feature branch

```bash
git checkout -b feature/<your-feature-name>
```

> 🔄 **Branch naming** — always branch from `dev` or `main`, never commit directly to main. Use descriptive names: `feature/user-auth`, `bugfix/event-validation`, `docs/api-reference`. Pull latest before starting to minimize merge conflicts.

---

### Step 3 — Backend setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (see **Environment variables** below), then start the server:

```bash
npm run dev
```

> 🔒 **Never commit `.env` files.** Store sensitive config in GitHub Secrets (for CI/CD) or your deployment platform's environment variable settings. Use `.env.local` for local development and add it to `.gitignore`. Rotate credentials regularly and use separate keys per environment.

✅ Backend running at `http://localhost:5000`

---

### Step 4 — Frontend setup

```bash
cd frontend
npm install
```

Create a `.env` in `frontend/`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the dev server:

```bash
npm run dev
```

✅ Frontend running at `http://localhost:5173`

---

### Step 5 — Development workflow

```bash
git add .
git commit -m "feat: add user registration flow"
git push origin feature/<your-feature-name>
```

Open a Pull Request from your feature branch to `dev`. Request a review from at least one team member before merging.

> 💡 **Development habits that save time** — pull latest `dev` before starting. Write atomic commits with clear messages. Use conventional commits: `feat:`, `fix:`, `docs:`, `style:`, `refactor:`, `test:`, `chore:`. Run `npm run lint` before pushing. Keep PRs focused on one thing — mixing unrelated changes makes review harder and rollbacks messier.

---

## 🔐 Environment variables

### Backend — `backend/.env`

```env
# === SERVER ===
PORT=5000
NODE_ENV=development

# === DATABASE ===
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/campuseventhub

# === AUTHENTICATION ===
JWT_SECRET=generate_a_strong_random_secret_at_least_32_characters_long
JWT_EXPIRY=7d

# === FRONTEND ===
FRONTEND_URL=http://localhost:5173

# === EMAIL SERVICE ===
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_digit_app_password
EMAIL_FROM=noreply@campuseventhub.com

# === CLOUDINARY ===
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# === APPLICATION ===
APP_NAME=CampusEventHub
APP_VERSION=1.0.0
```

### Frontend — `frontend/.env`

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_NAME=CampusEventHub
```

> 🔑 **Setup guide**
>
> **JWT_SECRET:** Generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` — must be 32+ characters.
>
> **Gmail App Password:** Enable 2FA on your Google account → go to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords) → create a 16-digit password for this app. Don't use your actual Gmail password.
>
> **Cloudinary:** Sign up free at [cloudinary.com](https://cloudinary.com), get credentials from the dashboard.
>
> **MongoDB Atlas:** Create a free cluster, whitelist your IP, copy the connection string.
>
> **Production:** Never reuse dev secrets. Use separate strong credentials per environment. Store them in GitHub Secrets or your deployment platform. Enable secret scanning in GitHub settings.

---

## 📡 API reference

**Base URL:** `http://localhost:5000/api` (local) · `https://api.yourdomain.com/api` (production)

### Standard response format

All endpoints return this shape:

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { "key": "value" },
  "timestamp": "2024-05-18T10:30:00Z"
}
```

Errors include a code the frontend can handle:

```json
{
  "success": false,
  "message": "User not found",
  "code": "USER_NOT_FOUND",
  "status": 404
}
```

---

### Auth — `/api/auth`

| Method | Path | Description | Auth |
|---|---|---|---|
| `POST` | `/register` | Register student or college admin with email verification | ✗ |
| `POST` | `/login` | Sign in, returns HttpOnly cookie with JWT | ✗ |
| `GET` | `/logout` | Clear session and invalidate token | ✓ |
| `GET` | `/verify-email/:token` | Verify email using token sent via email | ✗ |
| `POST` | `/resend-verification` | Resend verification email | ✓ |
| `POST` | `/request-password-reset` | Send password reset link | ✗ |
| `POST` | `/reset-password` | Reset password using valid reset token | ✗ |
| `GET` | `/profile` | Get current user profile and permissions | ✓ |
| `PUT` | `/profile` | Update full user profile | ✓ |
| `PATCH` | `/profile` | Partial profile update (selective fields) | ✓ |
| `POST` | `/change-password` | Change password with old password verification | ✓ |
| `GET` | `/admin/pending-users` | List users awaiting superadmin approval | ✓ Admin |
| `GET` | `/admin/all-users` | List all users with filters and pagination | ✓ Admin |
| `PATCH` | `/admin/approve-user/:id` | Approve and activate a pending account | ✓ Admin |
| `DELETE` | `/admin/reject-user/:id` | Reject registration and notify user | ✓ Admin |
| `POST` | `/admin/create-student` | Create student account as college admin | ✓ Admin |
| `GET` | `/college/pending-students` | Get pending students for college admin approval | ✓ CollegeAdmin |

---

### Colleges — `/api/colleges`

| Method | Path | Description | Auth |
|---|---|---|---|
| `GET` | `/` | List all active colleges with pagination | ✗ |
| `GET` | `/:id` | Get college details and statistics | ✗ |
| `POST` | `/` | Create new college | ✓ Admin |
| `PUT` | `/:id` | Update college details | ✓ Admin |
| `DELETE` | `/:id` | Deactivate college and archive data | ✓ Admin |
| `GET` | `/:id/has-active-admin` | Check if college has an active admin | ✗ |
| `GET` | `/:collegeId/users` | List all users in a college | ✓ Admin |

---

### Events — `/api/events`

| Method | Path | Description | Auth |
|---|---|---|---|
| `GET` | `/` | List events with filters (college, status, date range) | ✓ |
| `GET` | `/:id` | Get event details including registration stats | ✓ |
| `POST` | `/create` | Create new event | ✓ CollegeAdmin |
| `GET` | `/my/events` | Get current admin's events | ✓ CollegeAdmin |
| `PATCH` | `/:id` | Update event (handles staged updates) | ✓ CollegeAdmin |
| `PATCH` | `/:id/cancel` | Cancel event and notify registered students | ✓ CollegeAdmin |
| `PATCH` | `/:id/pause` | Pause event, stop new registrations | ✓ CollegeAdmin |
| `PATCH` | `/:id/resume` | Resume paused event | ✓ CollegeAdmin |
| `DELETE` | `/:id` | Delete a draft event | ✓ CollegeAdmin |
| `GET` | `/admin/pending-events` | Get events awaiting superadmin review | ✓ Admin |
| `PATCH` | `/:id/approve` | Approve event for publishing | ✓ Admin |
| `DELETE` | `/:id/reject` | Reject event and notify admin | ✓ Admin |

---

### Registrations — `/api/registrations`

| Method | Path | Description | Auth |
|---|---|---|---|
| `POST` | `/register/:eventId` | Register for event or join waitlist if full | ✓ Student |
| `GET` | `/my` | Get current student's registrations | ✓ Student |
| `GET` | `/:id` | Get a specific registration | ✓ |
| `PATCH` | `/:id/confirm-waitlist` | Confirm a promoted waitlist spot | ✓ Student |
| `DELETE` | `/:id` | Cancel registration and free the slot | ✓ Student |
| `GET` | `/event/:eventId` | List all registrations for an event | ✓ CollegeAdmin |
| `GET` | `/event/:eventId/export` | Export registrations as CSV | ✓ CollegeAdmin |
| `PATCH` | `/:id/approve` | Approve a pending registration | ✓ CollegeAdmin |
| `PATCH` | `/:id/reject` | Reject registration and notify student | ✓ CollegeAdmin |
| `PATCH` | `/:id/attendance` | Mark student as attended or absent | ✓ CollegeAdmin |
| `GET` | `/event/:eventId/waitlist` | Get waitlist queue for an event | ✓ CollegeAdmin |
| `GET` | `/stats/:eventId` | Get registration statistics | ✓ CollegeAdmin |

---

### Comments — `/api/comments`

| Method | Path | Description | Auth |
|---|---|---|---|
| `POST` | `/` | Post a comment on an event | ✓ Student |
| `GET` | `/event/:eventId` | Get all comments for an event (threaded) | ✓ |
| `PATCH` | `/:id/like` | Like or unlike a comment | ✓ Student |
| `PATCH` | `/:id/pin` | Pin or unpin a comment | ✓ CollegeAdmin |
| `POST` | `/:id/official-reply` | Add an official admin reply | ✓ CollegeAdmin |
| `DELETE` | `/:id` | Delete own comment or moderate | ✓ |
| `GET` | `/admin/moderation` | Get flagged comments for moderation | ✓ Admin |

---

### Feedback — `/api/feedback`

| Method | Path | Description | Auth |
|---|---|---|---|
| `POST` | `/` | Submit post-event feedback | ✓ Student |
| `GET` | `/event/:eventId` | Get all feedback for an event | ✓ CollegeAdmin |
| `GET` | `/my` | Get current student's submitted feedback | ✓ Student |
| `GET` | `/admin/analytics` | Platform-wide feedback analytics | ✓ Admin |
| `GET` | `/college/mine` | College-specific feedback analytics | ✓ CollegeAdmin |

---

### Dashboards — `/api/dashboards`

| Method | Path | Description | Auth |
|---|---|---|---|
| `GET` | `/student` | Student dashboard with registered events | ✓ Student |
| `GET` | `/college-admin` | Admin dashboard with event metrics | ✓ CollegeAdmin |
| `GET` | `/super-admin` | Platform dashboard with analytics | ✓ Admin |
| `GET` | `/analytics` | Shared analytics across all roles | ✓ |
| `GET` | `/signals` | Real-time platform signal summary | ✓ Admin |

> 📌 **API design notes**
>
> All `✓` endpoints require a valid JWT in an HttpOnly cookie. Expired tokens return 401. Role checks happen after authentication — students get 403 on admin endpoints.
>
> List endpoints support `?page=1&limit=10`. Filters use `?status=approved&college=123`. Sorting uses `?sort=-createdAt` (minus for descending).
>
> **Edge cases handled:** duplicate registration prevention, waitlist auto-promotion on cancellation, soft-delete for audit trails, UTC timestamp normalization, concurrent request race conditions, cascade deletion on college/event removal, email delivery failures with retry logic, Cloudinary upload failures with fallback placeholders, concurrent waitlist updates via database transactions.
>
> **Rate limiting:** 100 requests/min per IP, 10 requests/min for auth endpoints. HTTP status codes are semantic — 200, 201, 400, 401, 403, 404, 409, 422, 500 — with custom error codes for frontend handling.

---

## 🗄️ Database schema

### Entity relationships

```
College (tenant)
 ├── Users (students, admins)
 │    ├── Registrations
 │    ├── Comments
 │    ├── Feedback
 │    └── AdminLogs
 └── Events
      ├── Registrations
      ├── Comments
      └── Feedback
```

### Collections

**Users**

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `_id` | ObjectId | Primary key | MongoDB auto-generated |
| `username` | String | Unique, required | Alphanumeric, 3–20 chars |
| `email` | String | Unique, required | Valid email format |
| `password` | String | Required, hashed | Bcrypt, 10 rounds |
| `firstName` | String | Required | Display purposes |
| `lastName` | String | Required | Display purposes |
| `role` | String | Enum | `student`, `college_admin`, `admin` |
| `college` | ObjectId | FK → College | Tenant isolation |
| `isVerified` | Boolean | Default: false | Email verification status |
| `isApproved` | Boolean | Default: false | Admin approval status |
| `isActive` | Boolean | Default: true | Account state |
| `isBlocked` | Boolean | Default: false | Moderation flag |
| `createdAt` | Date | Auto | ISO 8601 UTC |
| `updatedAt` | Date | Auto | ISO 8601 UTC |

**Colleges**

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `_id` | ObjectId | Primary key | MongoDB auto-generated |
| `name` | String | Unique, required | Full college name |
| `code` | String | Unique, required | Short identifier (3–4 chars) |
| `location` | String | Required | City/campus |
| `isActive` | Boolean | Default: true | Tenant status |
| `createdAt` | Date | Auto | ISO 8601 UTC |
| `updatedAt` | Date | Auto | ISO 8601 UTC |

**Events**

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `_id` | ObjectId | Primary key | MongoDB auto-generated |
| `title` | String | Required | Max 100 chars |
| `description` | String | Required | Markdown supported |
| `category` | String | Enum | Tech, Sports, Cultural, Academic, etc. |
| `location` | String | Required | Event venue |
| `startDate` | Date | Required | UTC |
| `endDate` | Date | Required | Must be > startDate |
| `maxParticipants` | Number | Required | Min 1 |
| `currentParticipants` | Number | Default: 0 | Registered count |
| `status` | String | Enum | Draft, Pending, Approved, Paused, Cancelled |
| `pendingUpdate` | Mixed | Optional | Staged changes awaiting approval |
| `college` | ObjectId | FK → College | Indexed |
| `createdBy` | ObjectId | FK → User | Admin who created |
| `bannerImage` | String | Optional | Cloudinary URL |
| `createdAt` | Date | Auto | ISO 8601 UTC |
| `updatedAt` | Date | Auto | ISO 8601 UTC |

**Registrations**

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `_id` | ObjectId | Primary key | MongoDB auto-generated |
| `event` | ObjectId | FK → Event, required | Indexed |
| `student` | ObjectId | FK → User, required | Indexed |
| `status` | String | Enum | Approved, Waitlisted, Attended, Cancelled |
| `waitlistPosition` | Number | Optional | Queue position |
| `registeredAt` | Date | Auto | ISO 8601 UTC |
| `attendedAt` | Date | Optional | Set by admin at event |
| `unique_index` | Compound | event + student | Prevents duplicate registrations |

**Comments**

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `_id` | ObjectId | Primary key | MongoDB auto-generated |
| `event` | ObjectId | FK → Event, required | Indexed |
| `author` | ObjectId | FK → User, required | Indexed |
| `content` | String | Required | Max 500 chars |
| `parentComment` | ObjectId | Optional | FK for threaded replies |
| `isPinned` | Boolean | Default: false | Admin-controlled |
| `likesCount` | Number | Default: 0 | Like counter |
| `likedBy` | Array | Default: [] | User IDs who liked |
| `createdAt` | Date | Auto | ISO 8601 UTC |
| `updatedAt` | Date | Auto | ISO 8601 UTC |

**Feedback**

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `_id` | ObjectId | Primary key | MongoDB auto-generated |
| `event` | ObjectId | FK → Event, required | Indexed |
| `student` | ObjectId | FK → User, required | Indexed |
| `rating` | Number | Required | 1–5 scale |
| `comment` | String | Optional | Max 500 chars |
| `submittedAt` | Date | Auto | ISO 8601 UTC |

**AdminLogs**

| Field | Type | Constraints | Notes |
|---|---|---|---|
| `_id` | ObjectId | Primary key | MongoDB auto-generated |
| `admin` | ObjectId | FK → User, required | Indexed |
| `action` | String | Required | create, update, approve, etc. |
| `targetType` | String | Required | Event, User, Registration |
| `targetId` | ObjectId | Optional | Entity reference |
| `details` | Mixed | Optional | JSON payload of changes |
| `ipAddress` | String | Optional | Source IP for audit |
| `timestamp` | Date | Auto | ISO 8601 UTC |

> 💾 **Database notes**
>
> Primary keys, foreign keys, and frequently queried fields (`college`, `status`, `createdAt`) are indexed. All dates are stored in UTC as ISO 8601 — convert to user timezone on the frontend.
>
> Never store plain passwords. Bcrypt with 10+ salt rounds only. Prefer status flags over hard deletes for audit trails. Use MongoDB sessions for multi-collection operations (e.g., waitlist auto-promotion). On college deletion, disable all child events and unregister students. On event cancellation, notify all registered students.

---

## 🔒 Security

- ✅ Validate and sanitize inputs on both frontend and backend
- ✅ Use HTTPS in production with valid SSL/TLS certificates
- ✅ Store secrets in environment variables — never hardcode credentials
- ✅ Rate-limit API endpoints (10 req/min auth, 100 req/min general)
- ✅ Restrict CORS to trusted domains only
- ✅ Keep dependencies current with monthly `npm audit`
- ✅ Set JWT expiry (7 days) with refresh token logic for long sessions
- ✅ Hash passwords with Bcrypt (10+ rounds) — never MD5 or SHA1
- ✅ Use HttpOnly, Secure, SameSite cookies for auth tokens
- ✅ Log all admin actions for compliance and incident investigation

```bash
npm audit
npm audit fix --audit-level=moderate
npm outdated
```

> 🛡️ **Production security checklist**
>
> Enable HTTPS and HSTS headers. Set a strong `JWT_SECRET` (32+ random chars). Configure CORS to whitelist only the frontend domain. Enable rate limiting via `express-rate-limit`. Set up email verification for new accounts. Implement password reset with 1-hour token expiry. Log all admin actions with timestamps and IPs. Use Cloudinary signed URLs. Enable GitHub secret scanning and branch protection. Run regular dependency audits (npm audit, Snyk). Monitor logs for suspicious activity. Implement request validation schemas (Joi or Yup). Use Mongoose ODM to prevent NoSQL injection. Never expose stack traces in production errors.

---

## 🌐 Deployment

### Environment variables for production

```env
PORT=5000
NODE_ENV=production
MONGO_URI=mongodb+srv://prod_user:prod_password@prod-cluster.mongodb.net/campuseventhub
JWT_SECRET=<32-character-random-string>
JWT_EXPIRY=7d
FRONTEND_URL=https://yourfrontend.com
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=notifications@campuseventhub.com
EMAIL_PASS=<16-digit-app-password>
EMAIL_FROM=noreply@campuseventhub.com
CLOUDINARY_CLOUD_NAME=prod_cloud_name
CLOUDINARY_API_KEY=prod_api_key
CLOUDINARY_API_SECRET=prod_api_secret
APP_NAME=CampusEventHub
APP_VERSION=1.0.0
```

---

### Backend deployment options

**Option 1 — PM2 (VPS/self-hosted)**

```bash
npm install -g pm2
pm2 start src/server.js --name "campuseventhub-api" --instances max --exec-mode cluster
pm2 save
pm2 startup
pm2 monit
```

**Option 2 — Docker**

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:5000/api/health', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"
CMD ["node", "src/server.js"]
```

```bash
docker build -t campuseventhub-api:latest .
docker run -p 5000:5000 --env-file .env.production campuseventhub-api:latest
```

**Option 3 — Docker Compose (full stack)**

```yaml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - MONGO_URI=mongodb://mongo:27017/campuseventhub
      - NODE_ENV=production
      - JWT_SECRET=${JWT_SECRET}
    depends_on:
      - mongo
    restart: unless-stopped
    networks:
      - app-network

  mongo:
    image: mongo:6-alpine
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
    environment:
      - MONGO_INITDB_ROOT_USERNAME=admin
      - MONGO_INITDB_ROOT_PASSWORD=${MONGO_PASSWORD}
    restart: unless-stopped
    networks:
      - app-network

volumes:
  mongo_data:

networks:
  app-network:
```

**Option 4 — PaaS (Railway / Render / Heroku)**

Push to Git, connect the repo in the platform dashboard, set environment variables, deploy automatically.

---

### Frontend deployment options

**Option 1 — Vercel / Netlify (recommended)**

```bash
npm run build
# Connect your GitHub repo — it auto-deploys on push
```

**Option 2 — AWS S3 + CloudFront**

```bash
npm run build
aws s3 sync dist/ s3://your-bucket-name/
aws cloudfront create-invalidation --distribution-id ABCDEF --paths "/*"
```

**Option 3 — Docker + Nginx**

```dockerfile
FROM node:18 AS builder
WORKDIR /app
COPY . .
RUN npm ci && npm run build

FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

> 🚀 **Deployment checklist**
>
> Use environment-specific config for dev, staging, and production. Never expose secrets in logs or error messages. Enable HTTPS with auto-renewing certificates (Let's Encrypt). Use separate database instances for staging and production. Set up daily MongoDB snapshots with 30-day retention. Monitor with New Relic or Datadog. Use a CDN (Cloudflare, CloudFront) for static assets. Implement graceful shutdown for zero-downtime deploys. Version Docker images with semantic versioning. Run Snyk or Dependabot in CI/CD. Document your rollback plan before you need it.

---

## 📜 Scripts

### Backend

| Command | Purpose |
|---|---|
| `npm run dev` | Start with Nodemon for hot reload |
| `npm start` | Start in production mode |
| `npm test` | Run Jest unit tests with coverage |
| `npm run test:watch` | Run tests in watch mode for TDD |
| `npm run lint` | Check code style with ESLint |
| `npm run lint:fix` | Auto-fix issues with Prettier |
| `npm run audit` | Check for dependency vulnerabilities |

### Frontend

| Command | Purpose |
|---|---|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Build production bundle to `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Check code style with ESLint |
| `npm run type-check` | TypeScript type checking (if applicable) |

---

## 🤝 Contributing

1. **Fork** the repo on GitHub
2. **Clone** your fork: `git clone https://github.com/your-username/CampusEventHub.git`
3. **Create** a feature branch: `git checkout -b feature/amazing-feature`
4. **Commit** with clear messages: `git commit -m 'feat: add amazing feature'`
5. **Push** to your fork: `git push origin feature/amazing-feature`
6. **Open** a Pull Request against `dev` with a clear description
7. **Request** a review from maintainers
8. **Address** feedback and update the PR
9. **Merge** after approval

Run this before each commit:

```bash
npm run lint:fix
git add .
git commit -m "style: format code"
```

**Commit format:**

```
feat: add new feature
fix: resolve bug in registration
docs: update API documentation
style: format code
refactor: improve authentication logic
test: add unit tests for user model
chore: update dependencies
```

> ✅ **PR checklist**
>
> All tests pass locally. Code follows linting standards. Docs updated where applicable. No hardcoded secrets. Commit messages follow conventional commits. PR description explains what and why. No merge conflicts. Code review requested from at least one team member. Edge cases handled — null checks, error handling, validation.

---

## 👥 Team

Built with 💙 during **Infosys Springboard Internship 6**.

<div align="center">

<table>
  <tbody>
    <tr>
      <td align="center" valign="top" width="33.33%">
        <a href="https://github.com/udaycodespace">
          <img src="https://github.com/udaycodespace.png" width="100px;" style="border-radius:50%;" alt="Uday Chaudhary"/>
          <br/><sub><b>SOMAPURAM UDAY</b></sub>
        </a>
        <br/>💻 Full-stack lead · Frontend architecture · Backend API · UI/UX
      </td>
      <td align="center" valign="top" width="33.33%">
        <a href="https://github.com/Gayatri-3168">
          <img src="https://github.com/Gayatri-3168.png" width="100px;" style="border-radius:50%;" alt="Gayatri"/>
          <br/><sub><b>Gayatri</b></sub>
        </a>
        <br/>💻 Backend developer · Database design · API integration · Testing
      </td>
      <td align="center" valign="top" width="33.33%">
        <a href="https://github.com/springboardmentor212">
          <img src="https://github.com/springboardmentor212.png" width="100px;" style="border-radius:50%;" alt="Charan"/>
          <br/><sub><b>Charan Mentor</b></sub>
        </a>
        <br/>🎓 Project mentor · Code review · Architecture guidance
      </td>
    </tr>
  </tbody>
</table>

</div>

---

## 🙋 Support

- **📖 Docs:** [Official documentation](./docs)
- **💬 Discussions:** [GitHub Discussions](https://github.com/springboardmentor212/CampusEventHub/discussions)
- **🐛 Issues:** [Bug reports](https://github.com/springboardmentor212/CampusEventHub/issues) — include reproduction steps
- **📧 Email:** [udaysomapuram@gmail.com](mailto:udaysomapuram@gmail.com.com)

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for full terms.

```
Copyright (c) 2024 CampusEventHub | Infosys Springboard Internship 6
```

---

<div align="center">

Built with 💙 during Infosys Springboard Internship 6

*If this helped you, a ⭐ on GitHub goes a long way.*

[![React](https://skillicons.dev/icons?i=react,vite,tailwind,nodejs,express,mongodb,js)](https://skillicons.dev)

</div>
