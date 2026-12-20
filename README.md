# Job Application Tracker

A MERN app for tracking internship and job applications through each stage
(Applied → Online Test → Interview → Offer / Rejected).

## Problem it solves
Applying to many roles makes it easy to lose track of where each application stands.
This app keeps them in one place with status updates, search, filters and stage counts.

## Tech stack
MongoDB, Express.js, React (Vite), Node.js, Mongoose, Axios, Jest, Supertest

## Features
- Add, edit and delete applications
- Update status inline from the list
- Search by company or role, filter by status
- Stats cards with a count per status
- Server-side validation with consistent JSON errors
- Loading, error and empty states in the UI

## Project structure
```
server/src/{config,models,controllers,routes,middleware}, app.js, server.js
server/tests/     API tests
client/src/{api,components}, App.jsx
```

## Setup
Requirements: Node.js and MongoDB running locally (or an Atlas connection string).

1. Backend
   ```
   cd server
   npm install
   copy .env.example .env     # then set MONGO_URI and PORT
   npm run dev
   ```
2. Frontend (new terminal)
   ```
   cd client
   npm install
   npm run dev
   ```
   Open http://localhost:5173. Set `VITE_API_URL` if the API is not at http://localhost:5000/api.
3. Tests: `cd server && npm test` (uses a separate `jobtracker_test` database).

## API
| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Health check |
| POST | /api/applications | Create (company and role required) |
| GET | /api/applications?status=&search= | List with filters |
| GET | /api/applications/stats | Count per status |
| PUT | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |

Errors return `{ success: false, message, errors? }` with 400 (validation, invalid id or
malformed input), 404 (not found), 413 (body too large) or 500.

## Testing
**Automated:** 20 Jest + Supertest tests covering create, validation failures, list,
filter, search, stats, update, delete, invalid id, missing id, missing body, repeated
query parameters and unknown routes. All passing.

**Manual (frontend):** add, empty-form validation, status change, edit, filter, search,
delete, and the error message shown when the server is stopped.

**Bugs found and fixed:**
- Tests failed with "Missing required sub-document 'driver'", a MongoDB driver 7.6+
  issue under Jest. Fixed with the `runtimeAdapters` connection option.
- A request with no body returned 500 instead of 400.
- Repeating a query parameter (`?search=a&search=b`) returned 500 instead of 400.

## Known limitations
- No authentication, so it is single-user
- No pagination
- No automated frontend tests (frontend checked manually)
- Tests need a local MongoDB instance
- CORS is open to all origins (development setting)
- No rate limiting