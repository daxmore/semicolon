# Semicolon

**Your Gateway to Developer Excellence** — a modern, cross-platform developer learning and community platform available on the **Web** and **Android**.

Semicolon brings curated books, research papers, video tutorials, interactive skill quizzes, gamified progression, and developer discussions together in one clean, responsive experience.

---

## Key Features

### Resource Library
- **Developer Books** — Curated technical books organized by subject and difficulty level with search, filtering, and online viewing.
- **Research Papers** — Academic and engineering papers searchable by topic and publication year.
- **Video Tutorials** — Hand-picked YouTube deep dives embedded cleanly inside the app.
- **Offline Reading (Android)** — Download and open saved documents natively on Android without leaving the app.
- **Material Requests** — Community members can request new books, papers, videos, or topics directly from the platform.

### Academy & Skill Paths
- **Structured Learning Paths** — Skill tracks organized into progressive levels.
- **Interactive Quizzes** — Multiple-choice challenges with instant feedback, score tracking, and XP rewards.
- **Certificates** — Printable certificates upon completing learning tracks.

### Developer Community
- **Categorized Discussions** — Browse and search posts across software engineering, design, AI/ML, cloud, and more.
- **Threaded Comments & Accepted Answers** — Collaborate with nested replies and highlight helpful solutions.
- **Voting & Moderation** — Upvote/downvote posts with instant UI updates and built-in content reporting.

### Gamification & Progress
- **XP & Leveling** — Earn experience points across quizzes and community participation.
- **Badges** — Unlock and equip achievement badges displayed on your profile.
- **Leaderboards** — Weekly and all-time rankings for active learners.
- **Personal Dashboard & History** — Track recent reading activity, progress, and notifications in one place.

### Admin Control Center
- **Full Content Management** — Manage books, papers, videos, categories, skills, quizzes, and badges.
- **Community & Request Moderation** — Review user reports, material requests, topic suggestions, and user accounts.
- **Analytics Overview** — At-a-glance platform counts and moderation queues.

### Native Android App (Capacitor 8)
- **Bundled Native Experience** — Built with Capacitor 8 and Gradle (`com.semicolon.app`) using local web assets for fast startup.
- **Adaptive Launcher Icon** — Crisp vector adaptive icon with Android 13+ monochrome themed icon support.
- **Edge-to-Edge Mobile UI** — Full-screen authentication flows, safe-area inset handling, and touch-friendly controls.
- **Native Capabilities** — Hardware back-button support, custom deep links (`semicolon://`), native sharing, offline connectivity banner, filesystem PDF downloads, and push-notification readiness.

### Plans & Pricing
- Free access to browsing books, papers, videos, academy paths, and community discussions.
- **Pro Plans** are currently in development — coming soon.

---

## Architecture Overview

Semicolon shares a single React codebase across **Cloudflare Pages** (Web) and **Capacitor 8** (Android), backed by **Supabase**.

```mermaid
flowchart LR
    Web["Web App (Cloudflare Pages)"]
    Android["Android App (Capacitor 8 + Gradle)"]
    Platform["Shared Platform Layer (src/platform/)"]
    React["React 19 + Vite 8 + Tailwind CSS v4"]
    Supabase["Supabase (Auth, PostgreSQL, Realtime, Storage)"]

    Web --> React
    Android --> Platform
    Platform --> React
    React --> Supabase
```

---

## Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, React Router 7, Tailwind CSS v4 |
| **State & Data** | TanStack Query 5, Axios |
| **Forms & Validation** | React Hook Form, Yup |
| **UI & Motion** | Framer Motion, Lucide React |
| **Backend** | Supabase (Auth, PostgreSQL, PostgREST, Realtime, Edge Functions, Storage) |
| **Mobile** | Capacitor 8, Gradle CLI (`@capacitor/app`, `browser`, `filesystem`, `keyboard`, `network`, `preferences`, `push-notifications`, `share`, `splash-screen`, `status-bar`) |
| **Testing & Lint** | Vitest, React Testing Library, Oxlint |
| **Web Hosting** | Cloudflare Pages |

---

## Project Structure

```text
semicolon/
├── android/                  # Capacitor 8 Android project (Gradle)
├── public/                   # Static assets, logo.svg, app-icon.svg, favicon.svg, _redirects
├── src/
│   ├── components/           # Shared layout, navigation, route guards, native bridge, admin layout
│   ├── contexts/             # Authentication & toast notification providers
│   ├── hooks/                # Data-fetching & mutation hooks (library, academy, community, admin)
│   ├── lib/                  # Supabase/Axios clients, sanitization helpers, utilities
│   ├── pages/                # 40+ responsive views across auth, library, academy, community, admin
│   ├── platform/             # Cross-platform Android + Web abstraction layer
│   ├── services/             # High-level PDF, sharing, and push notification services
│   └── __tests__/            # Automated unit tests
├── supabase/
│   ├── functions/            # Supabase Edge Functions
│   └── migrations/           # SQL schema, RLS policies, and RPC functions
├── capacitor.config.ts       # Capacitor configuration
├── package.json              # Web & Android build scripts
└── vite.config.js            # Vite + Vitest configuration
```

---

## Getting Started

### Prerequisites
- **Node.js** 22+
- **Supabase** project (URL and public/publishable key)
- For Android builds: **JDK 21**, **Android SDK 36**, and **ADB**

### Environment Setup
Copy `.env.example` to `.env` and fill in your Supabase public credentials:

```env
VITE_SUPABASE_URL=https://<your-project>.supabase.co
VITE_SUPABASE_ANON_KEY=<your-publishable-or-anon-key>
```

> Never place secret/service-role keys in frontend `.env` files, client code, or mobile app builds.

### Web Development
```bash
npm install
npm run dev        # Start local dev server
npm run test       # Run unit tests (Vitest)
npm run lint       # Run linter (Oxlint)
npm run build      # Build production bundle into dist/
npm run deploy     # Deploy to Cloudflare Pages
```

### Android Development (Gradle CLI)
```bash
npm run cap:sync         # Build dist/ and sync into android/
npm run android:debug    # Build debug APK
npm run android:install  # Install directly onto a USB-connected Android device
npm run android:release  # Build signed release APK (requires local keystore)
npm run android:bundle   # Build signed Google Play AAB (requires local keystore)
```

---

## What's Coming Next
- Pro memberships and integrated payments
- Expanded offline reading & download management
- Push notifications for replies, announcements, and request updates
- Richer learning analytics and skill tracks
