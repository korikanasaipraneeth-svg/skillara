# Skillara — Dream. Apply. Grow.

<p align="center">
  <img src="public/career-illustration.png" alt="Skillara Career & Recruitment Platform" width="680" />
</p>

A modern, full-stack career, recruitment, and technical assessment platform connecting **Candidates**, **Companies**, and **Platform Administrators** with real-time cross-tab synchronization, live coding workspaces, and integrated developer profiles.

---

## Key Features

### 1. Candidate Portal
- **Job Discovery & Smart Matching**: Browse published roles, filter by skills/location/work mode, save jobs, and submit applications.
- **Resume Builder & Scanner**: Create, manage, and scan resumes for ATS readiness.
- **Coding Workspace**: Solve algorithmic challenges in JavaScript, TypeScript, and Python with sample & hidden test cases, daily challenges, and streak tracking.
- **Connected Profiles**: Sync GitHub, LeetCode, and LinkedIn profiles.
- **Application & Interview Tracking**: Monitor application stages (`Applied` → `Under Review` → `Shortlisted` → `Interview Scheduled` → `Offer` → `Hired`), scheduled interviews, and direct messages.

### 2. Company Portal
- **Company Verification**: Submit registration details and verification documents for admin approval.
- **Job Posting & Management**: Create, publish, and manage job listings.
- **Applicant Pipeline**: Review candidates, shortlist, schedule interviews, and extend offers.
- **Team & Subscriptions**: Manage company sub-roles (`Owner`, `Recruiter`) and subscription plans.

### 3. Platform Administration (`Skillara Platform Control`)
- **Real-Time Dashboard**: Live cross-tab synchronization via `BroadcastChannel` + `localStorage` `storage` events with a live sync indicator and audit activity feed.
- **User Management**: Searchable, filterable directory with role management (`Candidate`, `Company`, `Admin`) and account status controls (`Active` / `Suspended`).
- **Company Management**: Search and filter companies by verification status (`Pending`, `Verified`, `Info Requested`, `Rejected`) with one-click approval, info requests, or rejection.
- **Job Management**: Moderate pending job submissions and manage published listings.
- **Application Monitoring**: Platform-wide recruitment oversight with search, stage filtering, sorting, expandable pipeline progress details, and CSV export.
- **Assessments & Coding**: Create and publish coding questions with sample/hidden JSON test cases, search/filter the question library, toggle daily challenges, and archive/delete questions.
- **Communication Center**: Broadcast targeted announcements (`All Users`, `Candidates Only`, `Companies Only`), view recent broadcasts, and manage support tickets with **Resolve** and **Undo (Reopen)** actions.
- **Subscriptions & Payments**: Monitor verified revenue, search/filter invoices (`Paid`, `Refunded`, `Pending`), issue or undo refunds, export CSVs, and view active subscription tiers.
- **Reports & Analytics**: Aggregated KPIs, visual hiring pipeline breakdown bars, operations summary, and CSV report export.
- **System & Security**: Real-time sync health, RBAC overview, searchable immutable audit logs with CSV export, and demo database reset.
- **Admin Profile**: Account metadata, active administrative privileges, and personal audit activity history.

---

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite 6, Tailwind CSS 4, Framer Motion, Lucide React
- **Backend**: Node.js, Express 5, SQLite / PostgreSQL (`pg`), Redis (`ioredis`)
- **PDF & Tooling**: `pdfjs-dist`, TypeScript (`tsc -b`)

---

## Project Structure

```text
├── infra/                  # Load balancer & Nginx configs
├── public/                 # Static assets, badges, and illustrations
├── server/
│   ├── routes/             # API routes (coding, integrations)
│   ├── services/           # Code execution, GitHub/LeetCode/LinkedIn sync, streaks
│   ├── db.ts               # Database setup
│   ├── index.ts            # Express server entrypoint
│   └── seedCoding.ts       # Coding challenge seed data
├── src/
│   ├── components/         # Landing page sections & dashboard components
│   ├── data/               # Portal seed data
│   ├── pages/              # Admin, Candidate, Company, and Auth pages
│   ├── services/           # Portal store (real-time sync), coding & integration APIs
│   └── types/              # TypeScript interfaces
├── index.html
├── package.json
└── vite.config.ts
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+ (20+ recommended for `--experimental-strip-types`)
- **npm** 9+

### Installation

```bash
git clone https://github.com/korikanasaipraneeth-svg/skillara.git
cd skillara
npm install
```

### Environment Setup
Copy `.env.example` to `.env` and configure any required environment variables:

```bash
cp .env.example .env
```

### Running Locally

1. **Start the Frontend (Vite Dev Server)**:
   ```bash
   npm run dev
   ```
2. **Start the Backend Server** (optional, for coding execution & integrations):
   ```bash
   npm run server
   ```
3. **Build for Production**:
   ```bash
   npm run build
   ```
4. **Preview Production Build**:
   ```bash
   npm run preview
   ```

---

## Visual Showcase

| Career & Talent Experience | Editorial Auth & Onboarding |
| :---: | :---: |
| <img src="public/career-illustration.png" alt="Career Illustration" width="340" /> | <img src="public/images/auth-editorial-3d.jpg" alt="Auth Editorial 3D" width="340" /> |

### Coding & Streak Achievement Badges
<p align="center">
  <img src="public/badges/bronze.jpg" alt="Bronze Badge" width="84" />
  <img src="public/badges/silver.jpg" alt="Silver Badge" width="84" />
  <img src="public/badges/gold.jpg" alt="Gold Badge" width="84" />
  <img src="public/badges/diamond.jpg" alt="Diamond Badge" width="84" />
  <img src="public/badges/master.jpg" alt="Master Badge" width="84" />
  <img src="public/badges/elite.jpg" alt="Elite Badge" width="84" />
</p>

---

## License

This project is private and proprietary.
