# CareerTrack

CareerTrack is a responsive MERN job application management system for tracking applications, recruitment stages, assessment deadlines, interviews, and dashboard statistics.

## Features

- User registration and login with bcrypt password hashing and JWT authentication
- Protected, user-specific application CRUD
- Dashboard totals, status distribution, recent applications, and upcoming deadlines
- Search, status and employment filters, and application sorting
- Responsive React UI with loading, empty, confirmation, success, and error states

## Technology Stack

- React 19, Vite, Tailwind CSS, React Router, Axios, Recharts, Lucide React
- Node.js, Express, Mongoose, MongoDB Atlas
- bcryptjs, jsonwebtoken, dotenv, CORS

## Project Structure

```text
backend/
  config/
  constants/
  controllers/
  middleware/
  models/
  routes/
  tests/
  utils/
frontend/
  src/
    components/
    constants/
    context/
    hooks/
    pages/
    services/
    utils/
docs/
screenshots/
```

## Environment Variables

Copy `backend/.env.example` and `frontend/.env.example`, then provide local or MongoDB Atlas values. Never commit a real `.env` file.

Backend:

```text
PORT=5000
MONGO_URI=<MongoDB connection string>
JWT_SECRET=<long random JWT secret>
JWT_EXPIRES_IN=7d
FRONTEND_ORIGIN=http://localhost:5173
```

Frontend:

```text
VITE_API_URL=http://localhost:5000/api
```

## Installation

```bash
cd backend
npm install
cp .env.example .env
npm run dev
```

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

## API Overview

| Method | Route | Authentication |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Bearer JWT |
| GET | `/api/applications` | Bearer JWT |
| POST | `/api/applications` | Bearer JWT |
| GET | `/api/applications/:id` | Bearer JWT |
| PUT | `/api/applications/:id` | Bearer JWT |
| DELETE | `/api/applications/:id` | Bearer JWT |

## Testing

Backend:

```bash
cd backend
npm run test:database
npm run test:api
```

The API test requires the backend server to be running. It uses temporary users and applications and cleans them after the workflow.

By default, the API test targets `http://localhost:5000`. To test a server at a different address, set the optional `API_TEST_URL` variable in `backend/.env` or your shell, for example `API_TEST_URL=http://localhost:5055`.

Frontend:

```bash
cd frontend
npm run test:payload
npm run build
npm run lint
```

## Screenshots

### Login Page
![CareerTrack Login Page](screenshots/login.png)

### Dashboard
![CareerTrack Dashboard](screenshots/dashboard.png)

### Application Management
![CareerTrack Applications](screenshots/applications.png)

### Add/Edit Application
![CareerTrack Application Form](screenshots/application-form.png)

## AI-Assisted Development

CareerTrack was developed with two AI coding assistants.

- **Code0:** used for the main development activities: architecture inspection, the authentication and application APIs, the React frontend, the Mongoose models, and a final review with regression tests.
- **Claude Code:** used after the Code0 usage limit was reached, to fix the application-editing `_id` error and salary clearing, clean up starter files, run final tests, correct the documentation, and set up the GitHub repository.

The [Code0 Development Log](docs/code0-usage.md) records each activity, the evidence behind it, and which checks the developer ran.
