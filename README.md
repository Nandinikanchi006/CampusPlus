# CampusPlus – Smart Campus Event & Attendance Management

\<p align="center">   \<strong>A smarter way to manage campus events, clubs, and student attendance.\</strong> \</p>

\<p align="center">   \<a href="[https://campus-plus-tau.vercel.app/](https://campus-plus-tau.vercel.app/)">Live Demo\</a> •   \<a href="[https://github.com/Nandinikanchi006/CampusPlus](https://github.com/Nandinikanchi006/CampusPlus)">GitHub Repository\</a> \</p>

---

## Overview

**CampusPlus** is a web-based campus event and attendance management platform designed to simplify how college clubs and event organizers coordinate activities and track student participation.

The platform provides a centralized environment for managing event sessions, sharing announcements, and recording student attendance through QR-based check-ins.

CampusPlus focuses on reducing manual attendance work, improving event coordination, and providing a more organized experience for students and organizers.

## Key Features

### 1. Authentication & Access Management

- Google account authentication.
- Verified-account-based organizer authorization.
- Role-based access restrictions.
- Protected organizer operations.

### 2. QR-Based Attendance Management

- Organizer-controlled QR attendance sessions.
- QR-based student check-in.
- Session-specific attendance records.
- Prevention of duplicate attendance submissions.
- Attendance access restricted according to user permissions.

### 3. Event & Club Coordination

- Organizer-managed attendance sessions.
- Official announcements.
- QR-session sharing through announcements.
- Centralized event participation workflow.

### 4. Cultural Memories

- Support for sharing campus memories.
- Image source validation.
- Author-based and organizer-based deletion permissions.

### 5. Security & Data Protection

- Firebase Authentication integration.
- Firestore security rules.
- Student data privacy restrictions.
- Verified organizer authorization.
- Protection against unauthorized attendance modifications.
- Server-validated timestamps and session status checks.

## Technology Stack

| Technology               | Purpose                              |
| ------------------------ | ------------------------------------ |
| React 19                 | Component-based user interface       |
| Vite 8                   | Development server and build tooling |
| TypeScript               | Type-safe development                |
| Tailwind CSS 4           | Utility-first styling                |
| Firebase Authentication  | User authentication                  |
| Cloud Firestore          | Application data storage             |
| Firestore Security Rules | Data access control                  |
| Lucide React             | Icon library                         |
| QRCode React             | QR code generation                   |
| Google GenAI SDK         | AI integration dependency            |
| Express                  | Backend framework dependency         |
| Git & GitHub             | Version control                      |
| Vercel                   | Application deployment               |

## Architecture

CampusPlus follows a frontend-and-cloud-services architecture.

```text
              STUDENTS / ORGANIZERS
                       |
                       v
                CAMPUSPLUS WEB APP
                       |
                 React + Vite
                       |
             Firebase Authentication
                       |
                  Cloud Firestore
                       |
              Firestore Security Rules
                       |
          +------------+------------+
          |                         |
     Student Access           Organizer Access
          |                         |
     QR Check-in             Manage QR Sessions
     View permitted data     Manage Attendance
     Campus Memories         Publish Announcements
```

## Security Design

Security is an important part of CampusPlus.

The application uses Firestore Security Rules to enforce access control at the database level.

Key security principles include:

- Students cannot assign themselves organizer privileges.
- Organizer operations require verified and authorized accounts.
- Students can access their own attendance records.
- Only authorized organizers can access attendance rosters.
- Students cannot submit attendance on behalf of other users.
- Attendance submissions require an active session.
- Duplicate or unauthorized attendance modifications are rejected.
- Image sources are validated to restrict unsafe URLs.

## Getting Started

Follow these instructions to run CampusPlus locally.

### Prerequisites

- Node.js (compatible with the project's Vite version).
- Bun package manager or npm.
- A Firebase project.
- Git.

### 1. Clone the Repository

```bash
git clone https://github.com/Nandinikanchi006/CampusPlus.git
```

### 2. Navigate to the Project

```bash
cd CampusPlus
```

### 3. Install Dependencies

Using Bun:

```bash
bun install
```

Alternatively, using npm:

```bash
npm install
```

### 4. Configure Firebase

Create a Firebase project and configure the required application credentials.

Refer to the project's `.env.example` file for the expected environment variable names.

Add the required environment variables to your local environment. Do not commit private credentials or service-account keys.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal.

### 6. Build for Production

```bash
npm run build
```

The production-ready files are generated in the `dist` directory.

## Deployment

CampusPlus is deployed using Vercel.

**Live Application:**
[https://campus-plus-tau.vercel.app/](https://campus-plus-tau.vercel.app/)

The deployment is connected to the GitHub repository for source-code management and production builds.

## Project Structure

```text
CampusPlus/
│
├── .github/
│   └── workflows/
│
├── design/
│
├── src/
│   ├── assets/
│   ├── components/
│   └── ...
│
├── .env.example
├── firebase-applet-config.json
├── firebase-blueprint.json
├── firestore.rules
├── index.html
├── metadata.json
├── package.json
├── bun.lock
├── security_spec.md
├── tsconfig.json
└── vite.config.ts
```

*Note: The structure above highlights repository files and folders; additional application modules may exist inside `src`.*

## Future Enhancements

Potential improvements for future releases:

- Advanced attendance analytics and visual reports.
- Event discovery and personalized recommendations.
- Automated event reminders and notifications.
- Improved organizer dashboards.
- Attendance export functionality.
- Enhanced accessibility and mobile experience.
- AI-assisted campus event information and support.

## Author

**Nandhini Kanchi**

B.Tech – Computer Science and Engineering

GitHub: [@Nandinikanchi006](https://github.com/Nandinikanchi006)

---

## License

This project is maintained for educational and academic purposes. Please contact the author before redistributing or reusing the project.

---

\<p align="center">
&#x20; \<strong>CampusPlus — Bringing Campus Communities Together.\</strong>
\</p>
