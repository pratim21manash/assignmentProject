# Task Manager — Frontend

React frontend for the Department Task Manager with RBAC.

## Tech Stack

- React 18
- React Router v6
- Axios
- Tailwind CSS v3
- Vite

## Project Structure

````
src/
├── api/
│   ├── axios.js          # Axios instance with x-user-id interceptor
│   ├── auth.js           # Auth API calls
│   ├── tasks.js          # Task API calls
│   └── users.js          # User API calls
├── components/
│   ├── Navbar.jsx        # Top nav with role-based links
│   └── ErrorMessage.jsx  # Reusable error display
├── constants/
│   └── roles.js          # ROLES and TASK_STATUS constants
├── context/
│   └── AuthContext.jsx   # Auth state (current user, login, logout)
├── pages/
│   ├── LoginPage.jsx     # Mock user switcher
│   ├── TasksPage.jsx     # Tasks list, create, delete, status update
│   └── UsersPage.jsx     # Users list, role/dept management
├── App.jsx               # Routing
└── main.jsx              # Entry point

## Setup

### 1. Start the backend

Make sure your backend API is running on port 8080.

```bash
# in your backend folder
npm run dev
````

### 2. Install and run the frontend

```bash
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`. Requests to `/api/*` are proxied to `http://localhost:8080` (configured in `vite.config.js`).

## How Auth Works

This app uses a simple mock auth system. There are no passwords — you pick a user from the login screen and that user's `_id` is stored in `localStorage` as `userId`. Every API request attaches it as the `x-user-id` header, which the backend reads to identify the current user.

## Assumptions

- The backend is running on `localhost:8080`
- The Vite proxy handles CORS in development (no CORS issues)
- `org_admin` cannot create tasks (per the permission matrix in the assignment)
- `dept_head` sees the Edit button on UsersPage but the backend enforces that they can only edit users in their own department
