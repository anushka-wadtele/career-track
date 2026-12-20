# Code0 Development Log

This log records how CareerTrack was built for the Frigga Cloud Software Developer Internship assessment. It separates three kinds of work:

- **Code0:** development activities performed with Code0 (Activities 1–5).
- **Claude Code:** work done with Claude Code after the Code0 usage limit was reached.
- **Developer:** work completed or verified manually by the developer.

No contribution is credited to more than one source.

## Evidence and Limitations

- **Code0:** the repository holds no Code0 session history. Each Code0 activity is therefore marked "User-reported; Code0 session history not independently verified." The code each activity describes is present in the repository.
- **Claude Code:** contributions are recorded in the Claude Code session in which they were made. Claude Code also made all three Git commits, so each carries a `Co-Authored-By: Claude` line. That line shows who made the commit, not who wrote all of its contents.
- **Commit `3116710`:** this commit packaged code that already existed in the working folder before Claude Code was used. According to the developer, that code was produced with Code0. Claude Code's only code change in this commit was the `_id` fix described below.
- **Developer verification:** test results recorded as developer-run were reported by the developer and are not reproduced by any stored log.

## Summary

| Area | Source | Evidence |
|---|---|---|
| Architecture inspection, database checks | Code0 (Activity 1) | User-reported |
| Authentication and application APIs, API tests | Code0 (Activity 2) | User-reported; code in commit `3116710` |
| React frontend | Code0 (Activity 3) | User-reported; code in commit `3116710` |
| Mongoose models, optional-date handling | Code0 (Activity 4) | User-reported; code in commit `3116710` |
| CORS, normalization cleanup, API checks, README expansion | Code0 (Activity 5) | User-reported; code in commit `f14fa4e` |
| Git and GitHub setup | Claude Code | Claude Code session; commit `44a7a35` |
| `_id` editing fix | Claude Code | Claude Code session; commit `3116710` |
| Salary-clearing fix, cleanup, documentation corrections | Claude Code | Claude Code session; commit `f14fa4e` |
| Test runs, browser testing, screenshots | Developer | Developer-reported; screenshots in `screenshots/` |

## Activity 1: Project Architecture Inspection

**Status:** Completed

**Evidence status:** User-reported; Code0 session history not independently verified.

**Development objective:** Review the existing frontend and backend before proposing or implementing changes.

**How Code0 assisted:** Inspected the repository structure, package manifests, frontend starter files, backend entry point, database connection module, existing folders, and Mongoose models.

**Architectural decisions:** Preserved the existing Vite/React and Express/Mongoose setup and existing database connection code. Confirmed separate `User` and `Application` collections, with `Application.user` referencing `User` by `ObjectId`. Kept INR as the currency default and Remote out of the employment-type enum.

**Changes made:** Implemented database-check support by correcting three-letter currency validation and adding `backend/tests/databaseCheck.js` plus the `test:database` package script. No database connection or environment configuration was modified.

**Independent verification:** Completed by the developer. The developer independently ran `npm run test:database` and confirmed that the MongoDB connection, schema validation, and User–Application relationship tests passed successfully.

**Testing and outcome:** The developer ran `npm run test:database` from the backend directory and confirmed successful MongoDB connection, User and Application schema validation, User–Application relationship population, and temporary-record cleanup.

## Activity 2: Backend Authentication and Application APIs

**Status:** Completed

**Evidence status:** User-reported; Code0 session history not independently verified.

**Development objective:** Implement secure authentication and user-specific application CRUD APIs with reusable backend components.

**How Code0 assisted:** Added modular authentication controllers and routes, reusable JWT authentication middleware, centralized validation and error handling, protected application CRUD routes, and a reusable API integration test script. Code0 also investigated a registration HTTP 500 failure and centralized JWT secret handling.

**Architectural decisions:** Authentication uses bcrypt password hashing and JWT bearer authentication. Application queries, updates, and deletes are scoped by the authenticated user's `ObjectId`. Shared constants and middleware keep validation and authorization behavior consistent. Temporary integration-test data is removed automatically.

**Changes made:** Added auth and application controllers/routes, authentication and application validation middleware, centralized API errors, a shared JWT secret utility, and `backend/tests/apiIntegrationCheck.js` with a `test:api` npm script. Added placeholder environment examples and preserved existing database connection configuration.

**Independent verification:** The developer independently restarted the backend and ran `npm run test:api` from the backend directory.

**Testing and outcome:** All 20 API integration tests passed with 0 failures. Independent verification confirmed health, authentication, validation, registration, duplicate and invalid login handling, JWT access, application CRUD, and cross-user access isolation.

## Activity 3: React Frontend Development

**Status:** Completed

**Evidence status:** User-reported; Code0 session history not independently verified.

**Development objective:** Build a responsive, reusable React interface for authentication, dashboard statistics, and application management.

**How Code0 assisted:** Replaced the Vite starter with a component-based React structure using centralized Axios services, authentication context, reusable UI components, protected routes, dashboard cards and charts, and application CRUD interfaces.

**Architectural decisions:** React Context manages authentication state and local storage persists the token and user. The centralized `api.js` client attaches JWT headers and handles backend error notifications. The dashboard derives metrics from the application list endpoint because no separate dashboard API is implemented. Tailwind theme constants and reusable components keep styling and UI behavior consistent.

**Changes made:** Added login/register pages, protected routing, an application layout/sidebar, dashboard summary cards, a Recharts status chart, recent applications, upcoming deadlines, application forms/cards/modals, search, status and employment filters, sorting, loading/empty states, confirmation deletion, and success/error notifications.

**Independent verification:** The developer tested the application in the browser and reported the results below. Editing existing applications is excluded because it failed at this stage; see the note below.

**Testing and outcome:** Browser verification confirmed registration, login, logout, protected-route redirects, dashboard statistics, creating, viewing, and deleting applications, search, filtering, sorting, assessment and interview deadlines, responsive layout, and data persistence after refresh. `npm run build` and `npm run lint` also passed.

**Editing bug and later fix:** The implementation from this activity contained an editing bug. Saving an existing application failed with `Unknown application field: _id`, because the edit form sent database-managed fields such as `_id` to the API. Editing, including status changes, did not work at this stage. Claude Code later fixed the bug; see [Claude Code Contributions](#claude-code-contributions). After that fix and the later salary-clearing fix, an automated Chrome check run by Claude Code confirmed that editing, status changes, clearing the salary, and clearing optional dates worked, and that the changes were still saved after a page reload. The developer then tested the same cases manually in the browser and confirmed that changing the status, clearing the salary, and clearing optional dates were saved and still present after a page reload.

## Activity 4: Mongoose Models and Optional-Date Integration

**Status:** Completed

**Evidence status:** User-reported; Code0 session history not independently verified.

**Development objective:** Implement maintainable User and Application schemas with shared constants.

**How Code0 assisted:** Created reusable application constants and implemented password handling, field validation, timestamps, ownership references, and initial compound indexes.

**Architectural decisions:** Separate collections remain linked through `Application.user`. Passwords are bcrypt-hashed only when changed. Schema defaults and enums enforce predictable status, employment-type, and currency values.

**Changes made:** Added `backend/constants/applicationConstants.js`, `backend/models/User.js`, and `backend/models/Application.js`.

**Independent verification:** The developer verified the application in the browser, including optional dates when creating applications. Editing or clearing saved dates could not succeed at this stage; see the note below.

**Testing and outcome:** Code0 ran local Mongoose validation without database connection: valid test documents passed, two Application indexes were detected, and both models were registered. Mongoose returned a `validateSync()` deprecation warning during earlier validation; the final payload tests used the supported validation API.

**Integration debugging example - optional dates:** The frontend application form initially sent empty optional `assessmentDeadline` and `interviewDate` strings. Backend validation accepts `null` for clearing saved dates but rejects empty strings. Code0 added a reusable `normalizeApplicationPayload` utility: create payloads omit empty optional dates, valid dates remain `YYYY-MM-DD` strings, and update payloads send `null` for cleared dates. Backend validation rules were unchanged.

**Independent verification:** Completed by the developer for creating applications with and without optional dates. Clearing a saved date requires editing, which failed at this stage because of the `_id` bug.

**Automated testing outcome:** `npm run test:payload` passed 4 tests with 0 failures. `npm run build` passed, and `npm run lint` passed.

**Editing bug and later fix:** The `_id` editing bug described in Activity 3 also meant that saved optional dates could not be edited or cleared at this stage. Code0's empty-date handling in `normalizeApplicationPayload` was kept; Claude Code later limited the payload to editable fields. Clearing optional dates was later confirmed by the automated Chrome check and by the developer's manual browser testing, both described in Activity 3.

## Activity 5: Final Review, Regression Testing, and Documentation

**Status:** Completed

**Evidence status:** User-reported; Code0 session history not independently verified.

**Development objective:** Review the finished application, remove configuration and data-handling inconsistencies, extend regression coverage, and expand the project README.

**How Code0 assisted:**

- **Final code review:** Reviewed the backend and frontend and identified the CORS, date-handling, test-coverage, and README improvements listed below.
- **CORS configuration:** Replaced the hardcoded frontend origin in `backend/server.js` with the `FRONTEND_ORIGIN` environment variable, with `http://localhost:5173` as the fallback.
- **Centralized date normalization:** Removed the duplicate normalization call from `ApplicationForm.jsx`, so `applicationService.js` is the single place where create and update payloads are normalized.
- **API regression testing:** Added two checks to `backend/tests/apiIntegrationCheck.js`: sending `null` clears the optional dates, and an invalid date is rejected with HTTP 400.
- **README improvements:** Expanded `README.md` with features, technology stack, project structure, environment variables, installation steps, an API overview, and testing instructions.

**Evidence note:** These changes appeared in the working folder between commits `3116710` and `f14fa4e` and were not made by Claude Code. Code0's role in them is based on the developer's account.

**Architectural decisions:** Deployment-specific values come from environment variables with safe local defaults. Payload normalization belongs to the service layer, so every caller gets the same behavior. Backend validation rules were unchanged.

**Changes made:** Updated `backend/server.js`, `backend/tests/apiIntegrationCheck.js`, `frontend/src/components/applications/ApplicationForm.jsx`, and `README.md`.

**Independent verification:** Developer-reported. The developer ran the final checks after Activity 5 and the Claude Code `_id` fix:

| Check | Command | Result |
|---|---|---|
| Database tests | `npm run test:database` | 5 passed |
| API integration tests | `npm run test:api` | 22 passed, 0 failed |
| Frontend payload tests | `npm run test:payload` | 5 passed, 0 failed |
| Frontend build | `npm run build` | Passed |
| Frontend lint | `npm run lint` | Passed |

The reported counts match the number of checks in the test files at that point.

**Testing and outcome:** All reported checks passed. API coverage increased from the 20 tests recorded in Activity 2 to 22, and payload coverage from the 4 tests recorded in Activity 4 to 5. The fifth payload test was added by Claude Code with the `_id` fix.

## Claude Code Contributions

Claude Code was used after the Code0 usage limit was reached. These contributions are not credited to Code0.

### Git and GitHub setup

- Committed the initial project (`44a7a35`), after checking that `.env` and `node_modules` were excluded.
- Installed the GitHub CLI and, with the developer's approval of the sign-in, created the GitHub repository and pushed the code.
- Made the repository public at the developer's request, after confirming that no `.env` file or secret value appears in the Git history.

### Application editing `_id` error

- **Problem:** Saving an edited application failed with `Unknown application field: _id`, so no existing application could be updated, including its status.
- **Cause:** The edit form sent the whole saved record, including database-managed fields such as `_id`, `user`, and timestamps. The backend accepts only editable fields.
- **Fix:** `normalizeApplicationPayload` in `frontend/src/utils/applicationPayload.js` now keeps only the 12 editable fields. Backend validation was unchanged.
- **Result:** Added a payload test for this case. The payload tests, lint, and build passed, and an edited payload was accepted by the backend validation middleware. Included in commit `3116710`.

### Final cleanup

- Fixed salary clearing: emptying the salary while editing now sends `null`, and the backend accepts `null` to clear it. Added one payload test and one API check.
- Changed the browser tab title to "CareerTrack".
- Removed unused Vite starter files and the default `frontend/README.md` after confirming nothing referenced them.

### Documentation corrections

- Wrote the original Activity 5 entry from the developer's description, and later separated its Code0 and Claude Code content in this log.
- Added evidence notes and the later-correction notes to Activities 3 and 4.
- Added `JWT_EXPIRES_IN=7d` to `backend/.env.example`.
- Corrected README statements about screenshots before they existed, and renamed the screenshot files from `.png.png` to `.png` so the README images display.
- Restructured this log and added the AI-Assisted Development section to the README.

### Testing run by Claude Code

These results come from the Claude Code session after the final cleanup:

| Check | Result |
|---|---|
| Database tests | 5 passed |
| API integration tests | 23 passed, 0 failed |
| Frontend payload tests | 6 passed, 0 failed |
| Frontend build and lint | Passed |
| Automated Chrome edit check | 11 checks passed |

The Chrome check created an application, changed its status, and cleared its salary and optional dates. The changes were still saved after a reload. It used a temporary user, which was deleted afterwards.

## Developer Work and Verification

- Used Code0 for Activities 1–5 and reviewed its changes.
- Ran the verification recorded in Activities 1–5.
- Tested the application in the browser for Activities 3 and 4.
- After the `_id` and salary-clearing fixes, manually tested editing in the browser: changing the status, clearing the salary, and clearing optional dates, each saved and still present after a page reload.
  `screenshots/edit-salary-cleared.png` shows the edit form for an application whose salary had been 800000, reopened with the salary empty.
- Captured the screenshots in `screenshots/` and wrote the README Screenshots section.
- Pushed commit `f14fa4e` to GitHub.

**Not yet repeated by the developer:** the automated checks (database, API, payload, build, and lint) after the Claude Code salary-clearing fix and final cleanup. The developer's most recent recorded run is the Activity 5 table.
