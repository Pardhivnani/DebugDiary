# DebugDiary

DebugDiary is a full-stack bug tracking and debugging knowledge workspace. It lets developers record issues, filter and search the bug backlog, update progress, and keep resolution details close to the original report.

## Features

- Dashboard totals for all bugs, active bugs, and resolved/closed bugs
- Create, edit, view, and delete bug records
- Search by title or description
- Filter by category, priority, and status
- Paginated bug list with newest-first ordering
- Update status independently from the full bug form
- Store resolution details and reusable solution notes
- Server-side validation and consistent JSON error responses
- Automated API tests with an in-memory MongoDB instance

## Tech stack

- **Client:** React 18, React Router, Vite
- **Server:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Testing:** Node.js test runner, Supertest, MongoDB Memory Server

## Project structure

```text
DebugDiary/
├── client/                 # React/Vite frontend
│   ├── src/
│   │   ├── app/            # Client-side routes
│   │   ├── components/     # Shared UI and bug form
│   │   ├── pages/          # Dashboard, list, details, and form pages
│   │   └── services/api.js # Frontend API client
│   └── vite.config.js      # Dev server proxy configuration
└── server/                 # Express/Mongoose API
    ├── src/
    │   ├── config/         # MongoDB connection
    │   ├── controllers/    # HTTP request handlers
    │   ├── middleware/     # Error handling
    │   ├── models/         # Mongoose schema
    │   ├── routes/         # API routes
    │   ├── services/       # Database operations
    │   └── validators/     # Request validation
    └── tests/              # API integration tests
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB (local installation or MongoDB Atlas)

## Getting started

### 1. Install dependencies

From the repository root:

```bash
cd client
npm ci

cd ../server
npm ci
```

### 2. Configure the server

Create `server/.env` from the provided template:

```bash
cd server
copy .env.example .env
```

On macOS/Linux, use `cp .env.example .env`.

Update `server/.env`:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/debugdiary
CLIENT_ORIGIN=http://localhost:5173
```

Use a MongoDB Atlas connection string in `MONGODB_URI` if you are not running MongoDB locally.

### 3. Start the API

```bash
cd server
npm run dev
```

The API starts on `http://localhost:5000` by default.

### 4. Start the client

In a second terminal:

```bash
cd client
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to the server on port 5000.

## Environment variables

### Server (`server/.env`)

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `MONGODB_URI` | Yes | None | MongoDB connection URI |
| `PORT` | No | `5000` | API listening port |
| `CLIENT_ORIGIN` | No | `http://localhost:5173` | Allowed browser origin for CORS |

### Client (`client/.env`)

The client uses `/api` by default. To call a separate API server, copy `client/.env.example` to `client/.env` and set:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Restart the Vite development server after changing client environment variables.

## Available scripts

### Client

Run these from `client/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build in `client/dist/` |
| `npm run preview` | Preview the production build locally |

### Server

Run these from `server/`:

| Command | Description |
| --- | --- |
| `npm start` | Start the API |
| `npm run dev` | Start the API with Nodemon |
| `npm test` | Run the API integration tests |

## API overview

All API responses use JSON. Successful responses have the form:

```json
{
  "success": true,
  "data": {}
}
```

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/dashboard/stats` | Dashboard totals |
| `GET` | `/api/bugs` | List bugs with search, filters, sorting, and pagination |
| `GET` | `/api/bugs/:id` | Get one bug |
| `POST` | `/api/bugs` | Create a bug |
| `PUT` | `/api/bugs/:id` | Replace a bug's editable fields |
| `PATCH` | `/api/bugs/:id/status` | Update only the status |
| `DELETE` | `/api/bugs/:id` | Delete a bug |

The list endpoint accepts `search`, `category`, `priority`, `status`, `page`, `limit`, `sort`, and `order`. Supported categories are `Frontend`, `Backend`, `Database`, `DevOps`, `Security`, and `Other`. Supported priorities are `Low`, `Medium`, `High`, and `Critical`. Supported statuses are `Open`, `In Progress`, `Resolved`, and `Closed`.

## Testing

From `server/`:

```bash
npm test
```

The tests start an isolated MongoDB instance in memory, so a separate MongoDB server is not required for the test suite.

## Production build

Build the client:

```bash
cd client
npm run build
```

The static output is written to `client/dist/`. Configure `VITE_API_BASE_URL` at build time when the API is hosted at a different origin. Serve the client with a static host that falls back to `index.html` for React Router paths.
