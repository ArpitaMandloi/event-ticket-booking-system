# Eventify – Event Ticket Booking System

## Project Description

**Eventify** is a full-stack Event Ticket Booking System built using React, Node.js, Express.js, MongoDB, JWT authentication, and Test-Driven Development (TDD).

---

## Main Features (Planned Scope)

- User registration, login, and role-based access control using JWT authentication
- Event creation, discovery, search, and management
- Ticket booking, availability tracking, and booking history management
- Input validation and structured API error handling
- Automated unit and integration testing across backend and frontend

*(Features will be marked as implemented as development progresses.)*

---

## Technology Stack

### Frontend
- React.js
- Vite
- HTML5
- CSS3
- Tailwind CSS
- React Router
- Axios

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT (`jsonwebtoken`)
- `bcrypt`
- `joi`

### Testing
- Jest
- Supertest
- Vitest
- React Testing Library

---

## Project Structure

```text
event-ticket-booking-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── services/
│   │   ├── validators/
│   │   └── app.js
│   ├── tests/
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── context/
│   │   ├── utils/
│   │   └── App.jsx
│   └── package.json
├── prompts/
├── screenshots/
├── docs/
├── README.md
├── .gitignore
└── package.json
```

---

## Development Status

- **Current Phase:** Step 02 – Backend and frontend infrastructure initialized.
- **Completed:**
  - Backend Express server, Mongoose database config, centralized error handling, CORS/JSON middleware, and `GET /api/health` endpoint
  - Backend Jest + Supertest TDD setup (`tests/health.test.js`)
  - Frontend Vite + React + Tailwind CSS v4 + React Router + Axios setup with initial Eventify landing page
  - Frontend Vitest + React Testing Library setup (`src/tests/App.test.jsx`)
- **Next Steps:** Authentication, database models, and core event/ticket booking features.

---

## Testing Approach

This project follows a **Test-Driven Development (TDD)** workflow:
- **Backend:** Unit and integration tests with **Jest** and **Supertest** (`npm test` inside `backend/`).
- **Frontend:** Component and routing tests with **Vitest** and **React Testing Library** (`npm test` inside `frontend/`).

---

## Installation Instructions

1. Clone the repository:
   ```bash
   git clone https://github.com/ArpitaMandloi/event-ticket-booking-system.git
   cd event-ticket-booking-system
   ```
2. Install backend dependencies and configure environment variables:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```
   Update `backend/.env` with your `MONGODB_URI`, `JWT_SECRET`, `PORT`, and `CLIENT_URL`.
3. Install frontend dependencies:
   ```bash
   cd ../frontend
   npm install
   ```
4. Run development servers:
   ```bash
   # Backend (from backend/)
   npm run dev

   # Frontend (from frontend/)
   npm run dev
   ```

---

## My AI Usage

AI tools are used transparently throughout this project with clear separation of responsibilities:

- **Google Antigravity:** Used for project scaffolding, implementation, coding, debugging, and running automated tests.
- **ChatGPT:** Used for architecture discussions, test planning, code review, and technical explanations.

Actual AI conversation history exports will be preserved in the `prompts/` directory as the project progresses. Only genuine conversation exports are stored there.

---

## Screenshots

*(Screenshots of the application UI and features will be added to `screenshots/` and linked here as frontend pages are built.)*

---

## API Documentation

### Health Check
- `GET /api/health` — Returns service health status, database connection state, and ISO timestamp.

*(Additional API endpoints, request/response schemas, and authentication requirements will be documented in `docs/` and summarized here as features are implemented.)*
