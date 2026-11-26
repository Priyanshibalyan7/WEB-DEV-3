# Lab 4 - Secure Connect and Communication Platform

## Setup
1. Install Node.js and MongoDB (or use a free MongoDB Atlas URI).
2. `npm install`
3. Edit `.env` (copy of `.env.example`) - set a strong `JWT_SECRET`.
4. `npm start`  ->  `[server] listening on http://localhost:5000`

## API
| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | /api/auth/signup | - | Register (bcrypt-hashed password) |
| POST | /api/auth/login | - | Returns JWT (also sets httpOnly cookie) |
| POST | /api/auth/logout | - | Clears cookie |
| GET | /api/auth/me | JWT | Current user |  
| POST/GET | /api/notes | JWT | Create / list own notes |
| GET/PUT/DELETE | /api/notes/:id | JWT | Read / update / delete own note |
| GET | /api/admin/users, /api/admin/notes | JWT + admin | RBAC demo |

Send the token as `Authorization: Bearer <token>` (or the `token` cookie).

## Real-time chat
Open http://localhost:5000, log in, open a second tab with another user and chat.
Socket events: `joinRoom`, `chatMessage` (client -> server); `joined`, `message`, `system` (server -> client).

## EventEmitter events
user:registered, user:loggedIn, note:created, note:updated, note:deleted, chat:message (see events/appEvents.js).

## Screenshots are in folder named as screenshots