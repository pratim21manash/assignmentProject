Setup

1. Install dependencies

##bash
npm install

````

2. Create a `.env` file in the root

```env
PORT=8080
DB=mongodb://localhost:27017/zakti_project
CLIENT=http://localhost:5173
BCRYPT_ROUNDS=12
NODE_ENV=dev
````

3. Start the server

```bash
# development
npm run dev

# production
npm start
```

The server runs at `http://localhost:8080`. On first startup it seeds the database with default users and tasks, but only if the users collection is empty.

Seed Users

All passwords are `password123`.

| Name    | Email               | Role      | Department  |
| ------- | ------------------- | --------- | ----------- |
| Alice   | alice@example.com   | org_admin | engineering |
| Bob     | bob@example.com     | dept_head | engineering |
| Charlie | charlie@example.com | member    | engineering |
| Diana   | diana@example.com   | dept_head | design      |
| Eve     | eve@example.com     | member    | design      |
| Frank   | frank@example.com   | member    | engineering |

API Endpoints

Auth

| Method | Endpoint    | Description        | Auth Required |
| ------ | ----------- | ------------------ | ------------- |
| GET    | /auth/users | Get all users      | No            |
| POST   | /auth/login | Log in with userId | No            |
| GET    | /auth/me    | Get current user   | Yes           |

Tasks

| Method | Endpoint          | Description        | Who Can Access             |
| ------ | ----------------- | ------------------ | -------------------------- |
| GET    | /tasks            | Get tasks          | All logged-in users        |
| POST   | /tasks            | Create a task      | Dept Head, Member          |
| PATCH  | /tasks/:id/status | Update task status | Assigned member, Dept Head |
| DELETE | /tasks/:id        | Delete a task      | Org Admin, Dept Head       |

Users

| Method | Endpoint                  | Description              | Who Can Access       |
| ------ | ------------------------- | ------------------------ | -------------------- |
| GET    | /users                    | Get users                | Org Admin, Dept Head |
| PATCH  | /users/:userId/role       | Update a user's role     | Org Admin, Dept Head |
| PATCH  | /users/:userId/department | Update user's department | Org Admin, Dept Head |

Authentication

There are no JWTs or sessions. Every protected request needs the user's MongoDB `_id` in a header:
