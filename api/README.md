## Setup

1. Install dependencies

```bash
npm install
```

2. Create a `.env` file in the root

```env
PORT=8080
DB=mongodb://localhost:27017/zakti_project
CLIENT=http://localhost:5173
BCRYPT_ROUNDS=12
NODE_ENV=dev
```

3. Start the server

```bash
# development
npm run dev

# production
npm start
```

The server runs at `http://localhost:8080`. On first startup it seeds the database with default users and tasks, but only if the users collection is empty.

## Seed Users

All passwords are `password123`.

- Alice (alice@example.com) — org_admin, engineering
- Bob (bob@example.com) — dept_head, engineering
- Charlie (charlie@example.com) — member, engineering
- Diana (diana@example.com) — dept_head, design
- Eve (eve@example.com) — member, design
- Frank (frank@example.com) — member, engineering

## API Endpoints

**Auth**

- GET /auth/users — get all users, no auth needed
- POST /auth/login — log in with a userId, no auth needed
- GET /auth/me — get the current logged in user, auth required

**Tasks**

- GET /tasks — get tasks, accessible by all logged in users
- POST /tasks — create a task, dept head and members only
- PATCH /tasks/:id/status — update task status, assigned member or dept head only
- DELETE /tasks/:id — delete a task, org admin and dept head only

**Users**

- GET /users — get users, org admin and dept head only
- PATCH /users/:userId/role — update a user's role, org admin and dept head only
- PATCH /users/:userId/department — update a user's department, org admin and dept head only
