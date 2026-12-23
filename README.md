# AI Growth Agency

**A premium, space-inspired digital growth agency website built with Next.js, React, and TypeScript.**

AI Growth Agency helps businesses attract customers, convert opportunities, and automate business operations through modern digital solutions.

Our growth framework is built around three core pillars:

- **Attract** â€” Premium website development and engaging digital experiences.
- **Convert** â€” Lead generation, paid media advertising, and conversion-focused solutions.
- **Automate** â€” AI automation, CRM integration, and intelligent business workflows.

This repository contains the agency's official website, portfolio showcases, lead management system, and protected administration dashboard.

---

## Overview

The AI Growth Agency website is designed to:

- Present the agency's services and capabilities.
- Showcase owned projects and concept demonstrations.
- Build trust through visual storytelling and project walkthroughs.
- Generate business inquiries.
- Manage incoming leads through a custom administration system.
- Monitor website performance and visitor analytics.

The website follows a **Space-Inspired Premium Editorial + Cinematic 2D Interactive Experience** design direction.

Its visual identity uses deep-space backgrounds, galaxy and nebula imagery, refined typography, subtle lighting, interactive cards, and controlled motion effects.

The design prioritizes usability, responsiveness, accessibility, and performance on desktop, tablet, and mobile devices.

---

## Core Services

| Service | Description |
|---|---|
| Website Development | Modern, responsive, and interactive websites |
| Lead Generation | Lead discovery and conversion-focused solutions |
| AI Automation | AI-powered workflow automation |
| CRM Integration | Business lead and customer management |
| Paid Media Ads | Digital advertising and campaign solutions |
| Data Analysis | Business data analysis and actionable insights |
| AI Video Generation & Editing | AI-assisted video content creation and editing |

---

## Design Philosophy

### Space-Inspired Visual Identity

The website uses a consistent visual language across its sections.

- Deep navy and near-black space backgrounds.
- Galaxy, Milky Way, and nebula-inspired imagery.
- Controlled blue, violet, and cyan lighting.
- Premium editorial typography.
- Glass-inspired surfaces and subtle borders.
- Atmospheric gradients and soft glow effects.

Different sections may use different space imagery to create visual variety while maintaining a consistent identity.

Background images should remain subtle enough to preserve content readability.

### Motion and Interaction

The experience uses lightweight 2D effects rather than heavy 3D rendering.

Examples include:

- Animated headline reveals.
- Smooth fade-in and fade-up transitions.
- Subtle blur and text reveal effects.
- Interactive card hover and glow effects.
- Smooth project transitions.
- Scroll-based section reveals.
- Subtle background movement.
- Responsive navigation interactions.

Reduced-motion preferences must be respected.

Performance and mobile usability take priority over decorative animation.

---

## Key Features

### 1. Cinematic Website Experience

- Space-inspired hero section.
- Animated headline and visual elements.
- Premium navigation with responsive mobile menu.
- AI Growth Engine presentation.
- Dedicated services and portfolio sections.
- Process, about, and contact sections.
- Responsive layouts across device sizes.
- Lightweight CSS-based animations.

### 2. Interactive Portfolio Showcase

The portfolio is designed to present the agency's work through an interactive, media-focused experience.

**Project selection and presentation:**

- Select a project without navigating to a separate details page.
- Display a large project video preview in the same showcase area.
- Present project screenshots through an interactive carousel.
- Show project descriptions and verified features.
- Display project category and development status.
- Provide a Live Demo link when a verified URL is available.
- Support smooth transitions between selected projects.
- Support mobile-friendly carousel navigation.

**Project media principles:**

- Use authentic project screenshots and screen recordings.
- Use curated video clips instead of automatically playing long recordings.
- Do not fabricate screenshots, testimonials, performance metrics, or project results.
- Clearly distinguish owned projects from concept projects.
- Use placeholders only when real media has not yet been supplied.

The portfolio contains ten projects.

**Owned projects under development:**

1. Smart Mudi Dokan
2. ONONNO
3. Chakri Khujhi
4. Get Me a Chai
5. SecureNexus
6. AgentOS
7. Sahadat Portfolio

**Concept showcases:**

1. Aether Robotics Showcase
2. PulseFlow B2B Funnel
3. NexusOps Support Copilot

Concept showcases are demonstrations of potential solutions, not completed client engagements.

Project development status and technical capabilities must be represented accurately.

### 3. Lead Management System

The website includes a custom lead collection and management workflow.

- Contact form submissions.
- Next.js API integration.
- Google Apps Script backend integration.
- Google Sheets-based lead storage.
- Automated email notifications.
- Lead ID generation.
- Lead status management.
- Input sanitization and formula-injection protection.

### 4. Admin Dashboard

The protected administration dashboard provides:

- Admin login and session authentication.
- Lead overview and management.
- Lead search and filtering.
- Lead status updates.
- Pagination and load-more functionality.
- System settings management.
- Website analytics dashboard.

### 5. Website Analytics

Google Analytics 4 integration provides insights into:

- Total users.
- Sessions.
- Page views.
- Traffic channels.
- Page performance.
- Device categories.

Analytics data is retrieved through server-side integration.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16 | Full-stack React framework |
| React 19 | User interface |
| TypeScript | Type safety |
| Tailwind CSS v4 | Styling utilities |
| CSS | Custom design and motion effects |
| Google Apps Script | Backend CRM integration |
| Google Sheets | Lead database |
| Google Analytics 4 | Website analytics |
| Vercel | Deployment platform |

The website uses lightweight CSS-based visual effects. Three.js, React Three Fiber, Drei, and GSAP are not part of the current design stack.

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

Replace the empty values with the appropriate credentials.

**Security requirements:**

- Never commit `.env.local`.
- Never expose private credentials in client-side code.
- Keep service account credentials server-side.
- Use secure, unique values for admin authentication secrets.

### 5. Run the Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### 6. Type Check

```bash
npx tsc --noEmit
```

### 7. Run ESLint

```bash
npx eslint .
```

### 8. Build for Production

```bash
npm run build
```

### 9. Run the Production Build Locally

```bash
npm run start
```

---

## Project Structure

```text
agency-portfolio/
â”‚
â”œâ”€â”€ public/
â”‚   â””â”€â”€ assets/
â”‚
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ app/
â”‚   â”‚   â”œâ”€â”€ admin/
â”‚   â”‚   â”œâ”€â”€ api/
â”‚   â”‚   â”œâ”€â”€ globals.css
â”‚   â”‚   â”œâ”€â”€ layout.tsx
â”‚   â”‚   â””â”€â”€ page.tsx
â”‚   â”‚
â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”œâ”€â”€ admin/
â”‚   â”‚   â”œâ”€â”€ home/
â”‚   â”‚   â””â”€â”€ ContactForm.tsx
â”‚   â”‚
â”‚   â””â”€â”€ lib/
â”‚
â”œâ”€â”€ .env.local
â”œâ”€â”€ .gitignore
â”œâ”€â”€ package.json
â”œâ”€â”€ package-lock.json
â”œâ”€â”€ tsconfig.json
â””â”€â”€ README.md
```

This is a high-level project structure. Individual files and folders may evolve during development.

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

The project includes security-related measures such as:

- Server-side handling of sensitive environment variables.
- Protected admin authentication.
- HMAC-based admin session authentication.
- Server-side Google Apps Script secret handling.
- POST-body secret validation.
- Input sanitization.
- Formula-injection protection in lead storage.

Never publish real API secrets, passwords, private keys, or session credentials.

---

## Development Principles

- Preserve the existing project architecture unless a change is explicitly approved.
- Keep the website responsive across device sizes.
- Maintain the original AI Growth Engine identity.
- Use authentic project media and verified information.
- Avoid unnecessary dependencies.
- Prefer lightweight CSS-based animations.
- Respect reduced-motion preferences.
- Protect all backend credentials.
- Preserve existing CRM, admin, authentication, and analytics functionality.
- Test changes before production deployment.
- Prioritize performance and usability over decorative effects.

---

## Roadmap

Planned development and improvements:

- Complete the cinematic website experience.
- Enhance services and portfolio interactions.
- Build the interactive project showcase with video and screenshot carousels.
- Organize authentic project media and walkthrough recordings.
- Expand project-specific descriptions and documentation.
- Complete and validate owned demo projects.
- Production deployment and improvements.
- Plumbing industry market validation.
- Lead discovery and prospect qualification system.
- AI-assisted content creation and social media workflow automation.

---

## Project Identity

**Project:** AI Growth Agency  
**Category:** Digital Growth Agency / AI Solutions  
**Website:** https://ai-growth-agency2.vercel.app/
**Repository:** GitHub  
**Development Status:** In Development

---

## License

All rights reserved.

Unless explicitly stated otherwise, the source code, branding, original designs, and project assets are the property of AI Growth Agency. No permission is granted to reproduce or redistribute them without authorization.

---

**Built with a focus on intelligent growth, premium digital experiences, and practical business automation.**
