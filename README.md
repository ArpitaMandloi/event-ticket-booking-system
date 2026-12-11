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

- **Current Phase:** Step 01 – Initial project structure and repository setup completed.
- **Next Steps:** Dependency installation, backend architecture, database models, authentication, and TDD test suites.
- No application features, APIs, or test suites have been implemented yet.

---

## Testing Approach

This project follows a **Test-Driven Development (TDD)** workflow:
- **Backend:** Unit and integration tests will be written with **Jest** and **Supertest** before implementing routes, services, and controllers.
- **Frontend:** Component and UI behavior tests will be written with **Vitest** and **React Testing Library**.
- Test suites have not been created or executed yet.

---

## Installation Instructions

*(To be completed as dependencies and runtime configurations are added in subsequent development steps.)*

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd event-ticket-booking-system
   ```
2. Configure environment variables in `backend/.env` using `backend/.env.example` as a template.
3. Dependency installation and run commands will be documented here once backend and frontend packages are configured.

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

*(API endpoints, request/response schemas, and authentication requirements will be documented in `docs/` and summarized here as endpoints are implemented.)*
