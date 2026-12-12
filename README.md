# Eventify – Event Ticket Booking System

## Project Overview

**Eventify** is a full-stack Event Ticket Booking System built using React, Node.js, Express.js, MongoDB, JWT authentication, and Test-Driven Development (TDD). It supports user registration and login, role-based access control (`user` and `admin`), event discovery with multi-criteria search and filtering, atomic concurrency-safe ticket booking, booking cancellation with seat restoration, and full admin event management.

---

## Features

### Authentication & Security
- User registration and login (`POST /api/auth/register`, `POST /api/auth/login`)
- Current user session retrieval (`GET /api/auth/me`)
- Password hashing with `bcrypt` (password hashes are never returned in API responses)
- Stateless authentication using JSON Web Tokens (`jsonwebtoken`)
- Role-based authorization middleware (`user` and `admin` roles)
- Request body and query validation using `joi`

### Event Management
- Admin-only event creation, editing, and deletion (`POST / PUT / DELETE /api/events`)
- Unique uppercase `eventCode` enforcement (`409 Conflict` on duplicates)
- Upcoming events listing sorted chronologically (`GET /api/events`)
- Event detail retrieval (`GET /api/events/:id`)
- Multi-filter search (`GET /api/events/search`) by event name, venue, category, date range (`startDate` / `endDate`), and price range (`minPrice` / `maxPrice`)

### Ticket Booking & Concurrency Protection
- Authenticated ticket booking (`POST /api/events/:id/book`)
- Atomic MongoDB `findOneAndUpdate` seat decrement (`availableSeats >= ticketCount` and `date > now`) to prevent overselling under concurrent requests
- Ticket price captured at booking time (`ticketPriceAtBooking`) and preserved even if event pricing changes later
- Validation rejecting non-integer or `< 1` ticket counts, insufficient seats, and past/started events without altering seat availability
- User booking history (`GET /api/bookings/me`)
- Owner-verified booking cancellation before event start (`POST /api/bookings/:id/cancel`) with duplicate cancellation protection and atomic seat restoration
- Admin seat inventory top-up (`POST /api/events/:id/add-seats`)

### React Frontend
- Responsive navigation bar with role-based links (`Home`, `Events`, `My Bookings`, `Admin Dashboard`, `Login`, `Register`, `Logout`)
- Pages: Home, Register, Login, Events Listing & Search Filters, Event Details & Booking, My Bookings & Cancellation, Admin Dashboard, Create Event, Edit Event, and 404 Not Found
- Loading, error, and empty states across all views

---

## Technology Stack

### Frontend
- React 19, Vite 8, HTML5, CSS3, Tailwind CSS v4 (`@tailwindcss/vite`), React Router v7, Axios

### Backend
- Node.js, Express.js v5, MongoDB, Mongoose v9, JWT (`jsonwebtoken`), `bcrypt`, `joi`, `cors`, `dotenv`

### Testing
- **Backend:** Jest v30, Supertest
- **Frontend:** Vitest v5, React Testing Library, `@testing-library/jest-dom`, `jsdom`

---

## Folder Structure

```text
event-ticket-booking-system/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment loader (env.js) and Mongoose connection (db.js)
│   │   ├── models/          # Mongoose schemas: User, Event, Booking
│   │   ├── controllers/     # Route controllers: health, auth, event, booking
│   │   ├── routes/          # Express routers: healthRoutes, authRoutes, eventRoutes, bookingRoutes
│   │   ├── middleware/      # authenticate, authorizeRoles, validateRequest, errorHandler
│   │   ├── services/        # Business logic & atomic DB operations
│   │   ├── validators/      # Joi schemas for auth, events, and bookings
│   │   └── app.js           # Express application setup
│   ├── tests/               # Jest + Supertest integration test suites
│   ├── server.js            # HTTP server & MongoDB startup
│   ├── jest.config.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/      # Navbar, Layout, EventCard, EventForm, ProtectedRoute
│   │   ├── pages/           # Home, Register, Login, Events, EventDetails, MyBookings, AdminDashboard, CreateEvent, EditEvent, NotFound
│   │   ├── hooks/           # useAuth hook
│   │   ├── services/        # Axios instance & auth/event/booking API modules
│   │   ├── context/         # AuthContext session state
│   │   ├── utils/           # Date and currency formatters
│   │   ├── test/            # Vitest setup
│   │   ├── tests/           # Vitest + React Testing Library test suites
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env.example
├── prompts/                 # Actual AI session transcript exports
├── screenshots/             # Screenshots of the running application
├── docs/
├── README.md
├── .gitignore
└── package.json
```

---

## Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/ArpitaMandloi/event-ticket-booking-system.git
cd event-ticket-booking-system
```

### 2. Environment Variables
Create `backend/.env` from `backend/.env.example` (never commit `.env` to Git):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/eventify
JWT_SECRET=your_secure_random_jwt_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
```

Optionally create `frontend/.env` from `frontend/.env.example`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

### 3. Backend Setup & Run
```bash
cd backend
npm install
npm run dev
```
The API server starts on `http://localhost:5000` (or `PORT` from `.env`).

### 4. Creating an Admin Account (For Reviewers / Admins)
Public `/api/auth/register` always assigns the standard `user` role. To create or promote an `admin` account for accessing `/admin` and event management endpoints, set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `backend/.env` (or your shell environment) and run:
```bash
cd backend
npm run seed:admin
```
Then sign in at `http://localhost:5173/login` with that email and password.

### 5. Frontend Setup & Run
```bash
cd frontend
npm install
npm run dev
```
The React app runs on `http://localhost:5173`.

To build the frontend for production:
```bash
cd frontend
npm run build
```

---

## API Documentation

### Health
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns `{ status, service, database, timestamp }` |

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a `user` (`name`, `email`, `password`); returns `{ token, user }` |
| `POST` | `/api/auth/login` | Public | Authenticate user (`email`, `password`); returns `{ token, user }` |
| `GET` | `/api/auth/me` | Authenticated | Get currently authenticated user profile |

### Events
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/events` | Public | List upcoming events (`date > now`), sorted ascending |
| `GET` | `/api/events/search` | Public | Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `GET` | `/api/events/:id` | Public | Get event details by ID |
| `POST` | `/api/events` | Admin | Create a new event (`name`, `eventCode`, `venue`, `category`, `date`, `ticketPrice`, `availableSeats`) |
| `PUT` | `/api/events/:id` | Admin | Update event fields |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |

### Bookings & Seats
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/events/:id/book` | Authenticated | Atomically book `ticketCount` (>= 1) tickets for an upcoming event |
| `POST` | `/api/events/:id/add-seats` | Admin | Increment `availableSeats` by `seats` (>= 1) |
| `GET` | `/api/bookings/me` | Authenticated | List authenticated user's bookings with event details |
| `POST` | `/api/bookings/:id/cancel` | Booking Owner | Cancel a confirmed booking before event start and restore seats |

---

## How to Run Tests

### Backend Tests (Jest + Supertest)
Requires a running MongoDB instance (defaults to `mongodb://127.0.0.1:27017/eventify_test` or `MONGODB_TEST_URI`):
```bash
cd backend
npm test
```

### Frontend Tests (Vitest + React Testing Library)
```bash
cd frontend
npm test
```

---

## Actual Test Results

### Backend (`backend/npm test`)
- **5 test suites passed, 5 total (`38 passed, 38 total`)**
  - `tests/health.test.js`: 2/2 passed (health check `200 OK`, unknown route `404` JSON error)
  - `tests/auth.test.js`: 11/11 passed (registration, bcrypt password hashing, hidden password hashes, duplicate email `409`, Joi validation, login success/failures, JWT verification, role-based `403`/`200`)
  - `tests/events.test.js`: 11/11 passed (admin CRUD, RBAC `401`/`403`, duplicate `eventCode` `409`, Joi validation, upcoming filter, multi-parameter search, invalid price range rejection)
  - `tests/bookings.test.js`: 11/11 passed (booking creation, booking-time price capture, invalid quantities, insufficient seats, past event booking rejection, concurrent overselling protection, admin add-seats, user bookings list, ownership enforcement `403`, cancellation & seat restoration, duplicate cancellation rejection, post-start cancellation rejection)
  - `tests/seedAdmin.test.js`: 3/3 passed (admin creation with hashed password, existing user promotion to `admin`, missing credential validation)

### Frontend (`frontend/npm test` & `npm run build`)
- **4 test files passed, 4 total (`12 passed, 12 total`)**
  - `src/tests/App.test.jsx`: 4/4 passed (Home, Login, Register, 404 routing)
  - `src/tests/AuthForms.test.jsx`: 2/2 passed (registration token persistence, login error alert)
  - `src/tests/EventsAndBooking.test.jsx`: 3/3 passed (event listing & search filters, ticket booking confirmation, booking cancellation)
  - `src/tests/AdminUI.test.jsx`: 3/3 passed (role-based admin link/route protection, Admin Dashboard, Create Event form)
- **Production Build (`vite build`):** 104 modules transformed cleanly into `dist/`.

---

## Screenshots

Captured from the running full-stack application (`http://localhost:5173` connected to Express API + MongoDB):

### Home Page
![Eventify Home Page](screenshots/01-home-page.png)

### Events Listing & Search Filters
![Eventify Events Page](screenshots/02-events-page.png)

### Event Details & Booking Confirmation
![Eventify Booking Confirmation](screenshots/03-event-booking.png)

### My Bookings
![Eventify My Bookings](screenshots/04-my-bookings.png)

### Admin Event Dashboard
![Eventify Admin Dashboard](screenshots/05-admin-dashboard.png)

---

## My AI Usage

AI tools were used transparently throughout this assessment:

- **Google Antigravity:** Used for project scaffolding, TDD test creation, backend and frontend implementation, debugging (including Jest + MongoDB v7 driver VM compatibility), live browser verification, and documentation.
- **ChatGPT:** Used for architecture discussions, test planning, code review, and technical explanations.

Actual Google Antigravity session history is preserved in [`prompts/antigravity-session-transcript.jsonl`](prompts/antigravity-session-transcript.jsonl). Any external ChatGPT conversations must be exported manually from ChatGPT into `prompts/` if applicable.
