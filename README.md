<div align="center">
  <img src="./frontend/src/assets/logo.png" alt="CampusEventHub Logo" width="200" style="margin-bottom: 1rem;"/>
</div>

> Where college events actually happen

> Events shouldn't be scattered across WhatsApp statuses and Google Forms that nobody ever finds.

---

## 🔥 The Real Problem

```mermaid
graph LR
    A["📱 Events Announced"] --> B["Lost in Noise"]
    A --> C["No Tracking"]
    A --> D["Manual Chaos"]
    B --> Z["Nobody Shows Up"]
    C --> Z
    D --> Z
```

**We fixed it.**

---

## 🎯 What You Get

**Students:** Find events, register in one click, get notified.  
**Admins:** Create events, approve students, track attendance live.  
**SuperAdmin:** Approve colleges, monitor everything, audit all actions.

One platform. Three roles. Zero chaos.

---

## 🏗️ How It Works

```mermaid
sequenceDiagram
    actor S as Student
    participant FE as App
    participant BE as Backend
    participant DB as Database
    
    S->>FE: "Find event"
    FE->>BE: GET /events
    BE->>DB: Query events
    DB-->>BE: Return list
    BE-->>FE: Show to student
    FE-->>S: "Browse & pick"
    
    S->>FE: "Register"
    FE->>BE: POST /register
    alt Spot Available
        BE->>DB: Create registration
        DB-->>BE: Saved
        BE-->>FE: "You're in!"
    else Slot Full
        BE->>DB: Add to waitlist
        DB-->>BE: Position #7
        BE-->>FE: "Waitlist - we'll notify you"
    end
```

---

## 📊 Event Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft -->|Submit| Pending: Admin reviews
    Pending -->|Approve| Published: Live on platform
    Pending -->|Reject| Draft
    Published -->|Pause| Paused: Stop registrations
    Paused -->|Resume| Published
    Published -->|Cancel| Cancelled: Notify students
    Published --> [*]: Event ends
```

---

## 💻 Tech Stack

**Frontend:** React 18 + Vite + Tailwind  
**Backend:** Node.js + Express + MongoDB  
**Auth:** JWT (HttpOnly cookies)  
**Email:** Nodemailer  
**Files:** Cloudinary  

```mermaid
graph TB
    FE["🖥️ Frontend<br/>React<br/>Vite<br/>Tailwind"] -->|REST API| BE["🚀 Backend<br/>Express<br/>Mongoose<br/>JWT"]
    BE -->|Store| DB["💾 MongoDB<br/>Multi-tenant<br/>Audit logs"]
    BE -->|Upload| C["☁️ Cloudinary"]
    BE -->|Send| EM["📧 Nodemailer"]
```

---

## 🗄️ Data Model

```mermaid
graph TB
    COLL["🏫 College"]
    USER["👤 User<br/>student/admin/superadmin"]
    EVENT["📅 Event"]
    REG["✅ Registration"]
    FEED["⭐ Feedback"]
    
    COLL -->|has| USER
    COLL -->|has| EVENT
    USER -->|creates| REG
    EVENT -->|receives| REG
    EVENT -->|receives| FEED
    USER -->|submits| FEED
```

---

## ⚡ Quick Start

```bash
# 1. Clone
git clone https://github.com/springboardmentor212/CampusEventHub.git
cd CampusEventHub

# 2. Backend
cd backend && npm install
# Create .env: MONGO_URI, JWT_SECRET, EMAIL_*, CLOUDINARY_*
npm run dev  # http://localhost:5000

# 3. Frontend (new terminal)
cd frontend && npm install
# Create .env: VITE_API_URL=http://localhost:5000/api
npm run dev  # http://localhost:5173
```

**Done.** 5 minutes. Open browser.

---

## 🐳 Deploy (Docker Only)

```bash
# Build
docker build -t hub ./backend

# Run
docker run -d -p 5000:5000 --env-file .env.prod hub

# Verify
curl http://localhost:5000/api/health
```

---

## 📡 API Routes

```mermaid
graph TB
    subgraph A["🔐 Auth"]
        A1["POST /auth/register"]
        A2["POST /auth/login"]
        A3["GET /auth/profile"]
    end
    
    subgraph E["📅 Events"]
        E1["GET /events"]
        E2["POST /events/create"]
        E3["PATCH /events/:id"]
    end
    
    subgraph R["✅ Registration"]
        R1["POST /registrations/register/:eventId"]
        R2["GET /registrations/my"]
        R3["PATCH /registrations/:id/attendance"]
    end
    
    subgraph F["⭐ Feedback"]
        F1["POST /feedback"]
        F2["GET /feedback/event/:eventId"]
    end
```

---

## 🔒 Security

```
🔐 JWT + HttpOnly cookies
🔐 Bcrypt password hashing
🔐 Rate limiting
🔐 CORS restricted
🔐 Input validation
🔐 Audit logs for all actions
🔐 Email verification
```

---

## 🔄 Roles & Permissions

```mermaid
graph TB
    SU["⚙️ SuperAdmin<br/>━━━<br/>Approve colleges<br/>Review events<br/>View all analytics"]
    
    CA["🏫 College Admin<br/>━━━<br/>Create events<br/>Approve students<br/>Mark attendance"]
    
    S["👤 Student<br/>━━━<br/>Discover events<br/>Register/waitlist<br/>Submit feedback"]
    
    SU -->|approves| CA
    CA -->|manages| S
```

---

## 📁 Project Structure

```
CampusEventHub/
├── frontend/src
│   ├── api/
│   ├── components/
│   ├── pages/
│   └── context/
├── backend/src
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   └── middleware/
└── docs/
```

---

## 🎯 Features Built

```mermaid
graph LR
    A["Event Discovery"] --> B["Registration System"]
    B --> C["Attendance Tracking"]
    C --> D["Feedback & Analytics"]
    D --> E["Admin Dashboard"]
    E --> F["Compliance Audit Logs"]
    
    style A fill:#60a5fa
    style B fill:#34d399
    style C fill:#fbbf24
    style D fill:#f87171
    style E fill:#a78bfa
    style F fill:#8b5cf6
```

---

## 🛠️ Commands

```bash
npm run dev      # Start dev server
npm run build    # Production build
npm run lint     # Check code
npm run test     # Run tests
npm audit        # Security check
```

---



---

## 👨‍💼 Project Ownership & Credits

Built with 💙 during **Infosys Springboard Internship 6**.

<div align="center">
<table>
  <tbody>
    <tr>
      <td align="center" valign="top" width="50%">
        <a href="https://github.com/udaycodespace">
          <img src="https://github.com/udaycodespace.png" width="120px;" style="border-radius:50%;" alt="Uday Chaudhary"/>
          <br/><sub><b>SOMAPURAM UDAY</b></sub>
        </a>
        <br/>
        <b>🔴 Project Owner & Maintainer</b>
        <br/>
        💻 Full-stack architecture & lead development
        <br/>
        🎨 Frontend architecture & UI/UX design
        <br/>
        🚀 Backend API & database design
        <br/>
        🧪 Testing & quality assurance
        <br/>
        🎨 Figma designs & prototyping
        <br/>
        📦 Deployment & DevOps
        <br/>
        📝 Documentation & code review
      </td>
      <td align="center" valign="top" width="50%">
        <a href="https://github.com/Gayatri-3168">
          <img src="https://github.com/Gayatri-3168.png" width="100px;" style="border-radius:50%;" alt="Gayatri"/>
          <br/><sub><b>Gayatri</b></sub>
        </a>
        <br/>
        <b>Backend Developer</b>
        <br/>
        💾 Database implementation
        <br/>
        <sub>Milestone 1: Data models & schemas</sub>
        <br/>
        <sub>Milestone 2: API endpoints</sub>
        <br/>
        <br/>
        <a href="https://github.com/springboardmentor212">
          <img src="https://github.com/springboardmentor212.png" width="100px;" style="border-radius:50%;" alt="Charan"/>
          <br/><sub><b>Charan</b></sub>
        </a>
        <br/>
        <b>Project Mentor & Reviewer</b>
        <br/>
        🎓 Architecture guidance
        <br/>
        📋 Code review & best practices
      </td>
    </tr>
  </tbody>
</table>
</div>

---

---

## 🤝 Contributing

CampusEventHub is **open to contributions** for features and bug fixes that matter.

**We accept PRs for:**
- 🐛 Real bugs that break functionality
- ✨ Features students or admins actually need
- 🔧 Performance improvements
- 📝 Documentation fixes

**We don't accept:**
- UI tweaks or styling preferences
- Refactors without clear purpose
- Features solving non-existent problems

**How to contribute:**

```bash
git checkout -b fix/issue-name
# Make your changes
git commit -m "fix: solve the real problem"
git push origin fix/issue-name
# Open PR with clear description
```

All contributions require code review before merge.

---

## 📄 License

**CampusEventHub Custom License**

Copyright © 2024-2026 SOMAPURAM UDAY (@udaycodespace)  
All Rights Reserved

**You can:**
- Use for educational & personal purposes
- Contribute real bugs, features, & fixes
- Deploy for non-commercial use
- Include merged PRs in your resume

**You cannot:**
- Sell or commercialize this project
- Use without credit if forking
- Make unnecessary changes

**If your PR merges:**
You can credit this contribution on your resume, LinkedIn, and portfolio.

**If you fork:**
You MUST credit SOMAPURAM UDAY as original author and link to the original repo.

**Commercial use is ILLEGAL** without explicit permission.

[Full License →](./LICENSE-CAMPUSEVENTHUB.md)

---

<div align="center">

📧 **Get in touch** — [LinkedIn](https://linkedin.com/in/somapuram-uday) · [GitHub](https://github.com/udaycodespace) · [Email](mailto:udaysomapuram@gmail.com)

⭐ If this helped, star it on GitHub.

[React](https://react.dev) • [Vite](https://vitejs.dev) • [Node.js](https://nodejs.org) • [MongoDB](https://mongodb.com)

</div>