# SmartFC - Student Web Platform

Frontend web application for **SmartFC** students. It allows students to sign in, browse their subjects and activities, watch educational content, complete quizzes and tests, track progress, manage doubts, access OER/REA content, and use the translator module when available.

This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app) and uses React 18 with routing provided by `react-router-dom`.

## Live Deployment

The platform is currently running at:

- **http://smartfc.unicauca.edu.co:3000/estudiantes/**

## Table of Contents

- [Live Deployment](#live-deployment)
- [Overview](#overview)
- [Main Features](#main-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running in Development](#running-in-development)
- [Available Scripts](#available-scripts)
- [Production Build](#production-build)
- [Deployment / Proxy](#deployment--proxy)
- [Backend Integration](#backend-integration)
- [How It Works](#how-it-works)
- [Troubleshooting](#troubleshooting)

## Overview

**SmartFC Students** is the student-facing web interface for the SmartFC platform. The application consumes a SmartFC backend for authentication, loading schools/grades/subjects/activities, recording learning events, doubts, and progress metrics.

Main navigation is organized with `HashRouter`, which makes deployment easier in static hosting environments.

## Main Features

### Access and Session

- **Sign in**: student authentication with email and password (`/loginEstudiante`).
- **Registration**: student account creation by selecting school and grade (`/loadAllSchools`, `/loadAllGrades`, `/createEstudiante`).
- **Guest mode**: access to a guest view from the login screen.
- **Service check**: the login screen queries `/prueba` to indicate whether the backend is available.
- **Local session**: login information is stored in `localStorage` under the `login` key.

### Authenticated Student Modules

- **Home / Welcome**: overview of the available sections in the platform.
- **My Subjects**: view assigned/active subjects.
- **My Courses / Activities**: access activities and related content.
- **Practice Activities**: video playback, workshops, quizzes, and tests.
- **Quizzes and Tests**: answer questions with event tracking and feedback.
- **My Progress**: review progress for completed activities.
- **Doubts**: view and create doubts related to the student's learning experience.
- **REA Content**: browse and view Open Educational Resources.
- **My Account**: update profile information.
- **Feedback**: view feedback for activities/evaluations.
- **Translator**: module shown in the menu when `localStorage.hasRunaSubject === 'true'`.

### Progress Tracking

The `src/progressStore.js` file manages part of the local progress and synchronization with backend metrics:

- Marks video as watched (`check_video`).
- Marks workshop download/completion (`check_download`).
- Prevents duplicate stage submissions per session using `sessionStorage`.
- Retrieves student metrics through `/generateMetrica`.

## Tech Stack

- **React** 18
- **Create React App** / `react-scripts` 5
- **React Router DOM** 6 (`HashRouter`)
- **Axios** for some HTTP requests
- **Fetch API** for other HTTP requests
- **Sass/SCSS** for styling
- **Framer Motion** for animations
- **React Icons** for icons
- **React Player** for video playback
- **Cloudflare Workers / Wrangler** (`worker.js` and `wrangler.toml`) for an optional CORS/backend proxy

## Project Structure

```text
.
├── public/                  # Public static files (index.html, manifest, icons)
├── src/
│   ├── assets/              # Images, logos, and static resources
│   ├── components/          # Reusable components and partial views
│   │   ├── Translator/      # Translator module
│   │   └── ui/              # Base UI components
│   ├── containers/          # Containers/composed screens
│   ├── context/             # React contexts (e.g., VideoUrlProvider)
│   ├── documents/           # Local documents/resources
│   ├── modals/              # Application modals
│   ├── pages/               # Main pages/routes
│   ├── routes/              # App route definitions (App.jsx)
│   ├── styles/              # Global and component SCSS styles
│   ├── utils/               # Utilities
│   ├── config.js            # Base URL configuration and API helper
│   ├── progressStore.js     # Local/remote progress handling
│   ├── index.js             # React entry point
│   └── index.css            # Base styles
├── worker.js                # Cloudflare Worker/proxy to backend
├── wrangler.toml            # Wrangler configuration
├── package.json             # Dependencies and scripts
└── README.md
```

## Prerequisites

- **Node.js**: an LTS version compatible with `react-scripts@5` is recommended (generally Node 16+ or 18+).
- **npm**: included with Node.js.
- Access to the **SmartFC backend** configured in the application, or a backend compatible with the expected endpoints.

> Note: the local workspace may include `node_modules/` and `build/`, but for a clean setup you only need `package.json` and `package-lock.json`.

## Installation

1. Clone or download the repository.
2. Open a terminal in the project root.
3. Install dependencies:

```bash
npm install
```

## Configuration

### Backend URL

The backend base URL is currently hardcoded in `src/config.js`:

```js
const DEFAULT_BASE_URL = 'http://45.231.184.246:3000';
```

This URL is used by `getBaseUrl()` and by the `apiRequest()` helper to consume the backend.

If you need to point to a different server, update `DEFAULT_BASE_URL` in `src/config.js`.

### Development Proxy (CRA)

`package.json` includes:

```json
"proxy": "http://45.231.184.246:3000"
```

This can help during Create React App development, but several parts of the code build URLs directly using `getBaseUrl()`.

### Environment Files

The `.gitignore` includes `.env.local`, `.env.development.local`, `.env.test.local`, and `.env.production.local`, but the project currently does not include an `.env.example` nor read environment variables for the backend URL.

## Running in Development

Start the development server with:

```bash
npm start
```

Then open:

```text
http://localhost:3000
```

The app will reload when you save changes. Lint/build errors will appear in the console.

## Available Scripts

In the project directory, you can run:

### `npm start`

Runs the app in development mode.

### `npm test`

Launches the test runner in interactive watch mode.

### `npm run build`

Builds the app for production into the `build/` folder.

### `npm run eject`

Exposes Create React App's internal configuration. **This is a one-way operation**; use it only if you really need to customize the build setup.

## Production Build

To generate production assets:

```bash
npm run build
```

The output is generated in `build/`, with optimized and minified files ready for static deployment.

## Deployment / Proxy

### Static Deployment

Since the app uses `HashRouter`, it can be deployed to static hosting without special rewrite rules for client-side routes.

### Cloudflare Worker (Optional)

The repository includes:

- `worker.js`: a proxy that forwards requests to the configured backend and adds CORS headers.
- `wrangler.toml`: basic worker configuration (`smartfc-proxy`).

The worker currently points to:

```js
const BACKEND_URL = 'http://45.231.184.246:3000';
```

This can be used as an intermediate layer for CORS handling or routing, depending on the deployment strategy.

## Backend Integration

The app consumes SmartFC backend endpoints. Some endpoints identified in the code include:

- `GET /prueba` - service availability check.
- `POST /loginEstudiante` - student sign-in.
- `GET /loadAllSchools` - load schools.
- `GET /loadAllGrades` - load grades.
- `GET /loadAllStudent` - fetch students (used during registration).
- `POST /createEstudiante` - student registration.
- `POST /loadAllSubjectActivesMovil` - active subjects.
- `POST /loadAllActivitiesMovil` - activities.
- `GET/POST /loadAllcontents` - REA content.
- `POST /createEventos` - activity event tracking.
- `POST /generateMetrica` - student metrics/progress.
- `POST /loadDuda` / `POST /loadDudaStudents` / `POST /createDuda` - doubts management.
- `POST /uploadEstudiante` - profile update.

> The list above is not exhaustive; the frontend contains additional calls depending on the module.

## How It Works

- **Authentication**: the app considers a user authenticated if `login` exists in `localStorage`.
- **Protected routes**: without a session, main routes redirect to login; with a session, internal routing is enabled.
- **Local data**: `localStorage` is used for session/progress and `sessionStorage` to prevent duplicate stage submissions.
- **Media resources**: videos, workshops, and REA content are resolved from URLs provided by the backend.
- **User manual**: the welcome screen links to `/pdf/usermanual.pdf`.

## Troubleshooting

### I cannot sign in or data does not load

- Verify that the backend configured in `src/config.js` is running.
- Check connectivity to the `/prueba` endpoint.
- Review the browser console for CORS, network, or HTTP response errors.

### The frontend starts, but requests fail

- Confirm that the backend IP/port is reachable from your machine.
- If you are in a different environment, update `DEFAULT_BASE_URL` in `src/config.js`.
- Also review `worker.js` and `package.json` if you use a proxy/worker.

### Configuration changes are not reflected

- Stop and restart `npm start` after changing configuration.
- Clear browser cache if old session or resources interfere.

### Dependency installation issues

- Use a Node version compatible with Create React App 5.
- Remove `node_modules` and reinstall if there are local conflicts:

```bash
npm install
```