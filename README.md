# AI Growth Agency

**An AI-powered digital growth agency website built with Next.js, React, and Three.js.**

AI Growth Agency helps businesses grow through three core pillars:

- **Attract** — Premium website development and interactive 3D experiences.
- **Convert** — Lead generation and conversion-focused digital solutions.
- **Automate** — AI automation, CRM integration, and intelligent business workflows.

This repository contains the agency's official portfolio website, concept showcases, lead management system, and admin dashboard.

---

## Overview

The AI Growth Agency website is designed to present the agency's services, showcase digital solutions, generate business inquiries, and manage incoming leads through a custom-built administration system.

The website features a cinematic 3D hero experience built around an original glass cube concept representing the AI Growth Engine.

## Core Services

| Service | Description |
|---|---|
| Website Development | Modern, responsive, and interactive websites |
| Lead Generation | Lead discovery and conversion-focused solutions |
| AI Automation | AI-powered workflow automation |
| CRM Integration | Business lead and customer management |
| Paid Media Ads | Digital advertising solutions |
| Data Analysis | Business data analysis and insights |
| AI Video Generation & Editing | AI-assisted video content production |

## Key Features

### 1. Interactive Website Experience
- Cinematic hero section with an interactive 3D Growth Engine.
- Responsive layouts for desktop, tablet, and mobile.
- Modern UI with premium visual effects.
- Dedicated service and portfolio sections.
- Contact form for business inquiries.

### 2. Lead Management System
- Contact form submissions.
- Next.js API integration.
- Google Apps Script backend integration.
- Google Sheets-based lead storage.
- Automated email notifications.
- Lead status management.

### 3. Admin Dashboard
- Protected admin login.
- Lead overview and management.
- Lead search and filtering.
- Lead status updates.
- System settings management.
- Website analytics dashboard.

### 4. Website Analytics
Google Analytics 4 integration provides insights into:
- Total users.
- Sessions.
- Page views.
- Traffic channels.
- Page performance.
- Device categories.

### 5. Concept Projects

The portfolio includes concept showcases demonstrating potential solutions across different industries.

- **Aether Robotics Showcase**
- **PulseFlow B2B Funnel**
- **NexusOps Support Copilot**

These are concept projects, not representations of completed client engagements.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack React framework |
| React 19 | User interface |
| TypeScript | Type safety |
| Three.js | 3D graphics |
| React Three Fiber | React-based 3D rendering |
| Drei | 3D helpers and components |
| Tailwind CSS / CSS | Styling |
| Google Apps Script | Backend CRM integration |
| Google Sheets | Lead database |
| Google Analytics 4 | Website analytics |

---

## Getting Started

### Prerequisites

Install the following tools:

- Node.js
- npm
- Git
- Visual Studio Code (recommended)

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

### 2. Navigate to the Project

```bash
cd agency-portfolio
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root.

Add the following variables:

```env
GOOGLE_SCRIPT_URL=
GOOGLE_SCRIPT_SECRET=

ADMIN_PASSWORD=
ADMIN_SESSION_SECRET=

GA4_PROPERTY_ID=
GA4_CLIENT_EMAIL=
GA4_PRIVATE_KEY=
```

**Important:** Replace the empty values with your own credentials.

Never commit `.env.local` or expose private credentials in client-side code.

### 5. Run the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### 6. Build for Production

```bash
npm run build
```

To run the production build locally:

```bash
npm run start
```

---

## Project Structure

```text
agency-portfolio/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── admin/
│   │   ├── api/
│   │   ├── 3d-test/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   └── admin/
│   │
│   └── lib/
│
├── .env.local
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

*The structure above represents the main project areas; individual files may evolve during development.*

---

## Lead Management Architecture

The lead submission workflow:

```text
Website Contact Form
        |
        v
Next.js API Route
        |
        v
Google Apps Script
        |
        v
Google Sheets (Leads)
        |
        v
Admin Dashboard
```

The system also supports email notifications for new lead submissions.

### Lead Statuses

- New
- Contacted
- Qualified
- Proposal Sent
- Won
- Lost

---

## Security

The project includes several security-related measures:

- Server-side handling of sensitive environment variables.
- Protected admin authentication.
- HMAC-based admin session authentication.
- Server-side Google Apps Script secret handling.
- POST-body secret validation.
- Input sanitization and formula-injection protection in the lead storage workflow.

Never publish real API secrets, passwords, private keys, or session credentials.

---

## Development Notes

- Keep the website responsive across device sizes.
- Preserve the original AI Growth Engine visual identity.
- Avoid unnecessary dependencies and heavy animations.
- Keep 3D rendering performance-conscious.
- Do not expose admin or backend credentials in browser code.
- Test changes before production deployment.

---

## Roadmap

Planned development and improvements:

- GitHub repository setup and version control.
- Production deployment.
- Portfolio showcase expansion.
- Business-specific demo projects.
- Plumbing industry market validation.
- Lead discovery and prospect qualification system.
- AI-assisted content creation and social media workflow automation.

---

## Project Identity

**Project:** AI Growth Agency  
**Category:** Digital Growth Agency / AI Solutions  
**Website:** Coming Soon  
**Repository:** GitHub  
**Development Status:** In Development

---

## License

All rights reserved.

Unless explicitly stated otherwise, the source code, branding, original designs, and project assets are the property of AI Growth Agency. No permission is granted to reproduce or redistribute them without authorization.

---

**Built with a focus on intelligent growth, premium digital experiences, and practical business automation.**