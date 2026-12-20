# Code0 Development Log

This document records significant development activities completed with Code0 during the CareerTrack internship assessment. Entries distinguish Code0-generated verification from verification performed independently by the developer. Work done with Claude Code is identified separately and is not credited to Code0.

## Activity 1: Project Architecture Inspection

**Status:** Completed

**Development objective:** Review the existing frontend and backend before proposing or implementing changes.

**How Code0 assisted:** Inspected the repository structure, package manifests, frontend starter files, backend entry point, database connection module, existing folders, and Mongoose models.

**Architectural decisions:** Preserved the existing Vite/React and Express/Mongoose setup and existing database connection code. Confirmed separate `User` and `Application` collections, with `Application.user` referencing `User` by `ObjectId`. Kept INR as the currency default and Remote out of the employment-type enum.

**Changes made:** Implemented database-check support by correcting three-letter currency validation and adding `backend/tests/databaseCheck.js` plus the `test:database` package script. No database connection or environment configuration was modified.

**Independent verification:** Completed by the developer. The developer independently ran `npm run test:database` and confirmed that the MongoDB connection, schema validation, and User–Application relationship tests passed successfully.

**Testing and outcome:** The developer ran `npm run test:database` from the backend directory and confirmed successful MongoDB connection, User and Application schema validation, User–Application relationship population, and temporary-record cleanup.

## Activity 2: Backend Authentication and Application APIs

**Status:** Completed

**Development objective:** Implement secure authentication and user-specific application CRUD APIs with reusable backend components.

**How Code0 assisted:** Added modular authentication controllers and routes, reusable JWT authentication middleware, centralized validation and error handling, protected application CRUD routes, and a reusable API integration test script. Code0 also investigated a registration HTTP 500 failure and centralized JWT secret handling.

**Architectural decisions:** Authentication uses bcrypt password hashing and JWT bearer authentication. Application queries, updates, and deletes are scoped by the authenticated user's `ObjectId`. Shared constants and middleware keep validation and authorization behavior consistent. Temporary integration-test data is removed automatically.

**Changes made:** Added auth and application controllers/routes, authentication and application validation middleware, centralized API errors, a shared JWT secret utility, and `backend/tests/apiIntegrationCheck.js` with a `test:api` npm script. Added placeholder environment examples and preserved existing database connection configuration.

**Independent verification:** The developer independently restarted the backend and ran `npm run test:api` from the backend directory.

**Testing and outcome:** All 20 API integration tests passed with 0 failures. Independent verification confirmed health, authentication, validation, registration, duplicate and invalid login handling, JWT access, application CRUD, and cross-user access isolation.

## Activity 3: React Frontend Development

**Status:** Completed

**Development objective:** Build a responsive, reusable React interface for authentication, dashboard statistics, and application management.

**How Code0 assisted:** Replaced the Vite starter with a component-based React structure using centralized Axios services, authentication context, reusable UI components, protected routes, dashboard cards and charts, and application CRUD interfaces.

**Architectural decisions:** React Context manages authentication state and local storage persists the token and user. The centralized `api.js` client attaches JWT headers and handles backend error notifications. The dashboard derives metrics from the application list endpoint because no separate dashboard API is implemented. Tailwind theme constants and reusable components keep styling and UI behavior consistent.

**Changes made:** Added login/register pages, protected routing, an application layout/sidebar, dashboard summary cards, a Recharts status chart, recent applications, upcoming deadlines, application forms/cards/modals, search, status and employment filters, sorting, loading/empty states, confirmation deletion, and success/error notifications.

**Independent verification:** The developer independently tested the application in the browser. All listed browser tests passed.

**Testing and outcome:** Browser verification confirmed registration, login, logout, protected-route redirects, dashboard statistics, application CRUD, search, filtering, sorting, assessment and interview deadlines, responsive layout, and data persistence after refresh. `npm run build` and `npm run lint` also passed.

**Later correction:** Editing existing applications was later found to fail with `Unknown application field: _id`. See the related fix in Activity 5.

## Activity 4: Mongoose Models and Optional-Date Integration

**Status:** Completed

**Development objective:** Implement maintainable User and Application schemas with shared constants.

**How Code0 assisted:** Created reusable application constants and implemented password handling, field validation, timestamps, ownership references, and initial compound indexes.

**Architectural decisions:** Separate collections remain linked through `Application.user`. Passwords are bcrypt-hashed only when changed. Schema defaults and enums enforce predictable status, employment-type, and currency values.

**Changes made:** Added `backend/constants/applicationConstants.js`, `backend/models/User.js`, and `backend/models/Application.js`.

**Independent verification:** The developer independently verified the application in the browser, including optional-date create/edit/clear behavior.

**Testing and outcome:** Code0 ran local Mongoose validation without database connection: valid test documents passed, two Application indexes were detected, and both models were registered. Mongoose returned a `validateSync()` deprecation warning during earlier validation; the final payload tests used the supported validation API.

**Integration debugging example - optional dates:** The frontend application form initially sent empty optional `assessmentDeadline` and `interviewDate` strings. Backend validation accepts `null` for clearing saved dates but rejects empty strings. Code0 added a reusable `normalizeApplicationPayload` utility: create payloads omit empty optional dates, valid dates remain `YYYY-MM-DD` strings, and update payloads send `null` for cleared dates. Backend validation rules were unchanged.

**Independent verification:** Completed by the developer. Browser create/edit/clear behavior was confirmed for the optional dates.

**Automated testing outcome:** `npm run test:payload` passed 4 tests with 0 failures. `npm run build` passed, and `npm run lint` passed.

**Later correction:** Editing existing applications was later found to fail with `Unknown application field: _id`. See the related fix in Activity 5.

## Activity 5: Final Review, Regression Testing, and Documentation

**Status:** Completed

**Development objective:** Review the finished application, remove configuration and data-handling inconsistencies, extend regression coverage, and complete the project documentation, including this development log.

**How Code0 assisted (as reported by the developer):**

- **Final code review:** Reviewed the backend and frontend and identified the CORS, date-handling, test-coverage, and README improvements listed below.
- **CORS configuration:** Replaced the hardcoded frontend origin in `backend/server.js` with the `FRONTEND_ORIGIN` environment variable, with `http://localhost:5173` as the fallback.
- **Centralized date normalization:** Removed the duplicate normalization call from `ApplicationForm.jsx`, so `applicationService.js` is the single place where create and update payloads are normalized.
- **API regression testing:** Added two checks to `backend/tests/apiIntegrationCheck.js`: sending `null` clears the optional dates, and an invalid date is rejected with HTTP 400.
- **README improvements:** Expanded `README.md` with features, technology stack, project structure, environment variables, installation steps, an API overview, and testing instructions.

**Evidence note:** The CORS, normalization, API test, and README changes are present in the project files. The repository contains no Code0 session record for this activity, so Code0's authorship of these changes and its role in the final code review are based on the developer's account.

**Architectural decisions:** Deployment-specific values come from environment variables with safe local defaults. Payload normalization belongs to the service layer, so every caller gets the same behavior. Backend validation rules were unchanged.

**Changes made:** Updated `backend/server.js`, `backend/tests/apiIntegrationCheck.js`, `frontend/src/components/applications/ApplicationForm.jsx`, `README.md`, and this document.

**Work done with Claude Code, not Code0:** Claude Code wrote this Activity 5 entry, added the correction notes to Activities 3 and 4, and made the final documentation corrections, including `JWT_EXPIRES_IN` in `backend/.env.example`. It also made the following fix.

**Related fix (Claude Code):** Editing an application failed with `Unknown application field: _id` because the whole saved record was sent to the API. Claude Code limited the payload to editable fields in `applicationPayload.js` and added the fifth payload test.

**Independent verification:** Completed by the developer, who independently ran the final verification checks:

| Check | Command | Result |
|---|---|---|
| Database tests | `npm run test:database` | 5 passed |
| API integration tests | `npm run test:api` | 22 passed, 0 failed |
| Frontend payload tests | `npm run test:payload` | 5 passed, 0 failed |
| Frontend build | `npm run build` | Passed |
| Frontend lint | `npm run lint` | Passed |

**Testing and outcome:** All final checks passed. API coverage increased from the 20 tests recorded in Activity 2 to 22, and payload coverage from the 4 tests recorded in Activity 4 to 5. Authentication, user-specific application management, the dashboard, and the project documentation are complete.

## Final Submission Changes (Claude Code)

These changes were made with Claude Code after Activity 5 and are not credited to Code0.

- Changed the browser tab title to "CareerTrack".
- Removed unused Vite starter files and the default `frontend/README.md`.
- Fixed salary clearing: emptying the salary while editing now sends `null`, and the backend accepts `null` to clear it.
- Added one payload test and one API check for salary clearing.

**Checks run by Claude Code:** 5 database tests, 23 API integration tests, and 6 frontend payload tests passed with 0 failures. Build and lint passed. An automated Chrome check confirmed editing the status and clearing the salary and optional dates, with the changes still saved after a reload.

**Independent verification:** Not yet repeated by the developer for these changes. The results table in Activity 5 records the developer's earlier run.
