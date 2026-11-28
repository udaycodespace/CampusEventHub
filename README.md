<div align="center">
  <img src="./frontend/src/assets/logo.png" alt="CampusEventHub logo" width="160">

  <h1>CampusEventHub</h1>

  <p><b>Where college events actually happen.</b></p>

  <p>
    <img alt="Stars" src="https://img.shields.io/github/stars/springboardmentor212/CampusEventHub?style=flat-square&logo=github&color=FF6B6B&logoColor=white">
    <img alt="Stack" src="https://img.shields.io/badge/stack-MERN-4ECDC1?style=flat-square&logo=react&logoColor=white">
    <img alt="React" src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=white">
    <img alt="Vite" src="https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white">
    <img alt="Node" src="https://img.shields.io/badge/Node-18+-339933?style=flat-square&logo=node.js&logoColor=white">
    <img alt="MongoDB" src="https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white">
    <img alt="Express" src="https://img.shields.io/badge/Express-4-111827?style=flat-square&logo=express&logoColor=white">
    <img alt="Tailwind" src="https://img.shields.io/badge/Tailwind-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white">
  </p>
</div>

Events get lost in WhatsApp statuses, Instagram stories and Google Forms that nobody finds. CampusEventHub puts them in one place. Students find events and register in one tap. Admins see who is coming and track attendance.

## The problem

```mermaid
flowchart LR
    A(["Event posted"]):::start --> B["WhatsApp groups"]:::s1
    A --> C["Instagram stories"]:::s2
    A --> D["Random emails"]:::s3
    D --> E["Google Forms"]:::s4
    B --> F["Students never see it"]:::bad
    C --> F
    E --> F
    F --> G(["Empty event"]):::worse

    classDef start fill:#FF6B6B,stroke:#c92a2a,color:#fff
    classDef s1 fill:#ffedd5,stroke:#ea580c,color:#7c2d12
    classDef s2 fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef s3 fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef s4 fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef bad fill:#fce7f3,stroke:#db2777,color:#831843
    classDef worse fill:#C92A2A,stroke:#7f1d1d,color:#fff
```

| Problem | What happens today |
|:--|:--|
| Discovery | Students miss events because they never saw the post |
| Registration | Google Forms with duplicates and no way to check who is real |
| Attendance | Admins count heads by hand and the data is lost |
| Learning | No record of what worked, so the next event repeats the mess |

## How it works

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant H as Hub
    participant API as Backend
    participant DB as Database

    rect rgb(204, 251, 241)
    S->>H: Browse events
    H->>API: GET /events
    API->>DB: Query
    DB-->>S: Events list
    end
    rect rgb(255, 237, 213)
    S->>H: Register
    H->>API: POST /registrations/:eventId
    alt Spots available
        API->>DB: Create registration
        API-->>S: Confirmed and reminder set
    else Event full
        API->>DB: Add to waitlist
        API-->>S: Waitlisted, we will notify you
    end
    end
    Note over S,DB: Event day: check in with QR. After: leave feedback.
```

## Who uses it

| Role | What they get |
|:--|:--|
| Student | Browse all events, register in one click, join the waitlist automatically, get a 24 hour reminder, leave feedback |
| Event admin | Create an event with a title, date and capacity, watch registrations live, open or close spots, mark attendance by QR or by hand |
| SuperAdmin | Approve colleges, see every event and audit log, view system-wide analytics, manage roles |

## Run it

You need Node.js 18+, npm, and a MongoDB database (the free [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) tier works).

```bash
git clone https://github.com/udaycodespace/CampusEventHub.git
cd CampusEventHub
```

**Backend**

```bash
cd backend
npm install
```

Create `backend/.env`:

```bash
MONGO_URI=mongodb+srv://your_user:password@cluster.mongodb.net/campushub
JWT_SECRET=your_random_secret_key_here
EMAIL_HOST=smtp.gmail.com
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
CLOUDINARY_NAME=your_name
CLOUDINARY_KEY=your_key
CLOUDINARY_SECRET=your_secret
NODE_ENV=development
PORT=5000
```

```bash
npm run dev      # http://localhost:5000
```

**Frontend** (new terminal)

```bash
cd frontend
npm install
echo "VITE_API_URL=http://localhost:5000/api" > .env
npm run dev      # http://localhost:5173
```

<details>
<summary><b>Test accounts</b></summary>

| Role | Email | Password |
|:--|:--|:--|
| Student | `student@test.com` | `password123` |
| Admin | `admin@test.com` | `password123` |

</details>

<details>
<summary><b>All commands</b></summary>

| Where | Command | Does |
|:--|:--|:--|
| Frontend | `npm run dev` | Start dev server |
| Frontend | `npm run build` | Production build |
| Frontend | `npm run preview` | Test the production build locally |
| Frontend | `npm run lint` | Check code quality |
| Backend | `npm run dev` | Start with auto-reload |
| Backend | `npm run start` | Production |
| Backend | `npm run test` | Run tests |
| Backend | `npm audit` | Check for vulnerabilities |
| Root | `npm run dev:all` | Start both servers |
| Root | `npm run build:all` | Build both |

</details>

<details>
<summary><b>Event lifecycle</b></summary>

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Pending: Submit for review
    Pending --> Published: Admin approves
    Pending --> Draft: Needs changes
    Published --> Paused: Stop registrations
    Paused --> Published: Resume
    Published --> Cancelled: Cancel
    Published --> Ended: Date passed
    Cancelled --> [*]
    Ended --> [*]

    classDef draft fill:#dbeafe,stroke:#2563eb,color:#1e3a8a
    classDef pending fill:#fef3c7,stroke:#d97706,color:#78350f
    classDef live fill:#dcfce7,stroke:#16a34a,color:#14532d
    classDef paused fill:#e2e8f0,stroke:#475569,color:#0f172a
    classDef cancelled fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    class Draft draft
    class Pending pending
    class Published live
    class Paused paused
    class Cancelled cancelled
    class Ended paused
```

| Stage | Who sees it | What students can do |
|:--|:--|:--|
| Draft | Only the creator | Nothing yet |
| Pending | Admins | Nothing yet |
| Published | Everyone | Browse, register, get reminders |
| Paused | Everyone | Cannot register. Existing registrations stay |
| Cancelled | Nobody | Removed from listings, students are notified |
| Ended | Everyone | Archived, with feedback and analytics kept |

</details>

<details>
<summary><b>Architecture</b></summary>

```mermaid
flowchart TB
    subgraph FE["Frontend"]
        A["React 18"] --- B["Vite"] --- C["Tailwind CSS"] --- D["Axios"]
    end
    subgraph API["Backend"]
        E["Express"] --- F["JWT auth"] --- G["Rate limit"] --- H["Error handler"]
    end
    subgraph DB["Data"]
        I["MongoDB"] --- J["Mongoose"] --- K["Audit logs"]
    end
    subgraph EXT["Services"]
        L["Cloudinary<br/>event posters"]
        M["Nodemailer<br/>emails"]
    end
    FE -->|REST| API
    API --> DB
    API --> L
    API --> M

    style FE fill:#ccfbf1,stroke:#0f766e,color:#134e4a
    style API fill:#fee2e2,stroke:#dc2626,color:#7f1d1d
    style DB fill:#dcfce7,stroke:#16a34a,color:#14532d
    style EXT fill:#fef3c7,stroke:#d97706,color:#78350f
```

| Layer | Stack | Why |
|:--|:--|:--|
| Frontend | React 18, Vite, Tailwind | Fast dev server and simple styling |
| Backend | Node.js, Express | JavaScript on both sides |
| Database | MongoDB | Flexible for events, registrations and feedback |
| Auth | JWT in HttpOnly cookies | Secure, works on mobile and web |
| Files | Cloudinary | Posters live in the cloud, not on your server |
| Email | Nodemailer | Confirmations and reminders |

</details>

<details>
<summary><b>Data model</b></summary>

```mermaid
erDiagram
    COLLEGE ||--o{ USER : has
    COLLEGE ||--o{ EVENT : hosts
    USER ||--o{ REGISTRATION : makes
    EVENT ||--o{ REGISTRATION : receives
    EVENT ||--o{ FEEDBACK : gets
    USER ||--o{ FEEDBACK : submits

    COLLEGE {
        ObjectId college_id
        string name
        string email
        string status
        timestamp created_at
    }
    USER {
        ObjectId user_id
        string email
        string name
        string role
        ObjectId college_id
    }
    EVENT {
        ObjectId event_id
        string title
        string description
        datetime event_date
        int capacity
        string status
        ObjectId created_by
    }
    REGISTRATION {
        ObjectId reg_id
        ObjectId user_id
        ObjectId event_id
        string status
        datetime registered_at
    }
    FEEDBACK {
        ObjectId feedback_id
        ObjectId user_id
        ObjectId event_id
        int rating
        string comment
        datetime created_at
    }
```

</details>

<details>
<summary><b>API endpoints</b></summary>

| Group | Endpoint | Does |
|:--|:--|:--|
| Auth | `POST /auth/register` | Create an account |
| Auth | `POST /auth/login` | Log in |
| Auth | `GET /auth/profile` | Get your profile |
| Auth | `POST /auth/logout` | Log out |
| Events | `GET /events` | List events |
| Events | `POST /events` | Create an event |
| Events | `PATCH /events/:id` | Edit an event |
| Events | `DELETE /events/:id` | Delete an event |
| Registrations | `POST /registrations/:eventId` | Register for an event |
| Registrations | `GET /registrations/my` | Your registrations |
| Registrations | `PATCH /registrations/:id/attend` | Mark attendance |
| Registrations | `DELETE /registrations/:id` | Cancel a registration |
| Feedback | `POST /feedback` | Submit feedback |
| Feedback | `GET /feedback/event/:eventId` | Feedback for an event |

Full reference: [API.md](./docs/API.md)

</details>

<details>
<summary><b>Permissions</b></summary>

| Action | Student | Admin | SuperAdmin |
|:--|:-:|:-:|:-:|
| Browse and register for events | Yes | Yes | Yes |
| Cancel own registration | Yes | Yes | Yes |
| Submit feedback | Yes | Yes | Yes |
| Create and edit own events | No | Yes | Yes |
| Track attendance and manage registrations | No | Yes | Yes |
| See event analytics | No | Yes | Yes |
| See the admin dashboard | No | Yes | Yes |
| Delete other colleges' events | No | No | Yes |
| Approve colleges | No | No | Yes |
| Review all events and audit logs | No | No | Yes |
| Manage all roles | No | No | Yes |

</details>

<details>
<summary><b>Security</b></summary>

| Control | Detail |
|:--|:--|
| Authentication | JWT in HttpOnly cookies, which blocks token theft through XSS |
| Passwords | Bcrypt hashing, 10 rounds |
| Rate limiting | 100 requests per 15 minutes |
| CORS | Locked to your domain |
| Input | Validated on every route, with MongoDB injection prevention |
| Signup | Email verification |
| Accountability | Audit log for every action |
| Access | Role-based access control |
| Secrets | None in code |

Details: [SECURITY.md](./docs/SECURITY.md)

</details>

<details>
<summary><b>Project structure</b></summary>

```text
CampusEventHub/
├── frontend/src/    api, components, pages, context, styles
├── backend/src/     controllers, models, routes, middleware, utils
└── docs/            API.md, SECURITY.md, DEPLOYMENT.md
```

Deploying? See [DEPLOYMENT.md](./docs/DEPLOYMENT.md).

</details>

<details>
<summary><b>Troubleshooting</b></summary>

| Problem | Fix |
|:--|:--|
| MongoDB error | Check `MONGO_URI` in `backend/.env` |
| Port already in use | Run `lsof -i :5000` and stop that process |
| API unreachable | Make sure the backend is running on port 5000 |
| Emails not sending | Use a Gmail [app password](https://support.google.com/accounts/answer/185833) |

More help: [TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md). Still stuck? [Open an issue](https://github.com/springboardmentor212/CampusEventHub/issues).

</details>

<details>
<summary><b>Contributing</b></summary>

We are picky about pull requests because we care about the app.

| We accept | We do not accept |
|:--|:--|
| Bug fixes with clear steps to reproduce | Random UI or style tweaks |
| Features students or admins asked for | Refactors with no clear problem |
| Performance fixes with benchmarks | Features for hypothetical problems |
| Documentation fixes | Reformatting churn |
| Accessibility improvements | Anything that does not improve the app |

1. Find or open an [issue](https://github.com/springboardmentor212/CampusEventHub/issues).
2. Fork the repo and create a branch: `git checkout -b fix/issue-name`
3. Run `npm run lint` and `npm run test`. Both must pass.
4. Commit clearly, for example `fix: describe what you fixed`, then push.
5. Open a pull request that links the issue (`Fixes #123`), explains the change, and has screenshots if the UI changed.

We review in 3 to 5 days. Merged contributors are added below and get GitHub credit and resume permission.

</details>

## Team

<div align="center">
<table>
  <tr>
    <td align="center" width="33%">
      <a href="https://github.com/udaycodespace"><img src="https://github.com/udaycodespace.png?size=160" width="96" height="96" alt="Somapuram Uday"></a>
      <br><b>Somapuram Uday</b>
      <br>Project owner
      <br><sub>Full-stack, UI/UX and Figma design, deployment, docs</sub>
    </td>
    <td align="center" width="33%">
      <a href="https://github.com/Gayatri-3168"><img src="https://github.com/Gayatri-3168.png?size=160" width="96" height="96" alt="Gayatri"></a>
      <br><b>Gayatri</b>
      <br>Backend developer
      <br><sub>Database, data models and schemas, API endpoints</sub>
    </td>
    <td align="center" width="33%">
      <a href="https://github.com/springboardmentor212"><img src="https://github.com/springboardmentor212.png?size=160" width="96" height="96" alt="Charan"></a>
      <br><b>Charan</b>
      <br>Mentor
      <br><sub>Architecture guidance and code review</sub>
    </td>
  </tr>
</table>

<a href="mailto:udaysomapuram@gmail.com">Email</a> ·
<a href="https://github.com/springboardmentor212/CampusEventHub/discussions">Discussions</a> ·
<a href="https://linkedin.com/in/somapuram-uday">LinkedIn</a> ·
<a href="./LICENSE">License</a>
</div>
