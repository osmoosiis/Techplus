<div align="center">

# TechPlus

### The Developer Intelligence Platform

**Curated roadmaps · Live tech news · Hackathon discovery · Learning resources · Campus events, all in one place**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit-success?style=for-the-badge&logo=vercel)](https://tech-plus-kappa.vercel.app)

![React](https://img.shields.io/badge/React_18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-46E3B7?style=flat-square&logo=render&logoColor=black)
![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)

</div>

---

## What is TechPlus?

TechPlus is a full-stack developer platform built by developers, for developers. Tech learners waste hours hunting across dozens of sites for roadmaps, news, hackathons, jobs, events, and courses. TechPlus brings it all into a single, responsive dark-mode interface with personalized profiles, admin controls, and real-time content.

> *Built by developers who experienced the same struggles: missing opportunities, fragmented resources, and scattered information.*

**Live:** [tech-plus-kappa.vercel.app](https://tech-plus-kappa.vercel.app)

---

## Screenshots

| Home: Latest News | Roadmaps | Hackathons & Campus Events |
|---|---|---|
| ![Home](Home.png) | ![Roadmaps](roadmaps.png) | <img width="1817" height="950" alt="Hackathons" src="https://github.com/user-attachments/assets/3252e57e-51bd-482b-a16a-ec747692b571" /> |

| Resources | User Profile | Admin Panel |
|---|---|---|
| ![Resources](resources.png) | ![Profile](profile.png) | <img width="1817" height="950" alt="Admin Panel" src="https://github.com/user-attachments/assets/1d806bae-4ee4-43f4-b1e2-642fc8ff1f21" /> |

| Job Board |
|---|
| <img width="1817" height="950" alt="Job Board" src="https://github.com/user-attachments/assets/2887d192-5b52-41f9-bbc0-97ead85c5ab6" /> |

---

## Core Features

- **📰 Tech News Feed:** Live tech news from external sources. Filter by category (AI, ML, Cloud, Security, Web Dev, React, and more), search within results, and read full articles.
- **🗺️ Learning Roadmaps:** Multi-stage career roadmaps across 25+ domains (Full Stack, Data Analytics, AI/ML, DevOps, Blockchain, Cybersecurity, etc.) with downloadable PDFs and progress tracking.
- **🏆 Hackathons & Campus Events:** Browse, search, and save global hackathons plus college and club events. Filter by mode (Online / Offline / Hybrid) and keep saved items across sessions.
- **💼 Job Board:** Jobs and internships for young professionals, filterable by Full-time, Part-time, and Contract.
- **📚 Resource Library:** Curated courses, certifications, and playlists organized by domain and type, with bookmarking and resume-learning support.
- **👤 User Profiles:** Personal dashboard showing videos watched, roadmaps explored, saved content, bookmarks, and verification status.
- **🔐 Auth System:** JWT-based auth with email OTP verification, password reset, session persistence, and role-based access (User / Admin).
- **🛡️ Admin Panel:** Manage users, club/college events (create, edit, update status, delete), hackathon listings, and platform content.

---

## Tech Stack

**Frontend**

| Technology | Purpose |
|---|---|
| React 18 + Vite | UI framework and build tool |
| TailwindCSS | Utility-first styling |
| React Router v6 | Client-side routing |
| Context API | Global state (Auth, Dark Mode, Toast) |
| Axios | HTTP client with interceptors |

**Backend**

| Technology | Purpose |
|---|---|
| Node.js + Express | REST API server |
| MongoDB + Mongoose | Database and ODM |
| JWT | Stateless authentication |
| Nodemailer | OTP email delivery |
| node-cron | Scheduled sync tasks |
| express-rate-limit | API rate limiting |

**Infrastructure**

| Service | Role |
|---|---|
| Vercel | Frontend hosting (deploys from `client/`) |
| Render | Backend hosting (deploys from `server/`) |
| MongoDB Atlas | Cloud database |

---

## Project Structure

```text
Techplus/
├── client/
│   ├── public/pdfs/          # Downloadable roadmap PDFs
│   ├── scripts/              # generateRoadmapPdfs.mjs
│   └── src/
│       ├── components/       # Navbar, Layout, Toast, ClubEventManager, ...
│       ├── config/           # API + news domain config
│       ├── context/          # Auth, DarkMode, Toast providers
│       ├── data/             # Static roadmap + update data
│       ├── hooks/            # Custom hooks
│       ├── pages/            # Hackathons, JobBoard, Roadmaps, Profile, AdminPanel, ...
│       ├── services/         # Client-side cache service
│       └── utils/
├── server/
│   ├── controllers/          # auth, club, hackathon, job, news, playlist, roadmap, user
│   ├── cron/                 # Scheduled hackathon sync
│   ├── database/             # MongoDB connection
│   ├── emailVerify/          # OTP email sender
│   ├── middleware/           # auth, admin, rate limiter
│   ├── models/               # Mongoose schemas
│   ├── routes/               # REST API routes
│   ├── scripts/              # Seed + promoteAdmin scripts
│   ├── services/             # News, hackathon, playlist, roadmap services
│   ├── utils/
│   └── server.js
├── render.yaml
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js v18+
- MongoDB Atlas account (or a local MongoDB instance)

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/Techplus.git
cd Techplus
```

### 2. Backend setup (`server/`)

```bash
cd server
npm install
cp .env.example .env
```

Open `server/.env` and fill in your MongoDB URI, JWT secret, client URL, and SMTP email settings. Then start the server:

```bash
npm start
```

Optional: seed data or promote an admin user:

```bash
node scripts/seedHackathons.js
node scripts/seedPlaylists.js
node scripts/promoteAdmin.js
```

### 3. Frontend setup (`client/`)

In a new terminal:

```bash
cd client
npm install
cp .env.example .env
```

Set your backend API URL in `client/.env` (e.g. `http://localhost:5000`), then run:

```bash
npm run dev
```

Optional: regenerate the roadmap PDFs:

```bash
node scripts/generateRoadmapPdfs.mjs
```

---

## Deployment

- **Frontend:** Vercel, root directory `client/`
- **Backend:** Render, configured via `render.yaml`
- **Database:** MongoDB Atlas

---

## Contributing

Contributions are welcome! Fork the repo, create a feature branch, and open a pull request.

---

## License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">
Made with ❤️ by the TechPlus team
</div>
