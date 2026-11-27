# GigHub – Freelance Marketplace (MERN)

Clients post projects, freelancers send proposals, clients hire one and review the work when it is done.

**Stack:** Express, Mongoose, dotenv, bcrypt, jsonwebtoken, cors (server) · React, react-router-dom, Fetch API, Context API, Vite (client).
             

## API summary (all under /api)
| Area | Endpoints |
|---|---|
| Auth | POST /auth/register, /auth/login, /auth/refresh, /auth/logout · GET /auth/me, /auth/admin-check |
| Projects | GET /projects (q, skills, minBudget, maxBudget, page, limit, sort) · GET /projects/mine, /projects/:id · POST /projects · PUT, DELETE /projects/:id · PATCH /projects/:id/complete |
| Proposals | POST, GET /projects/:projectId/proposals · GET /proposals/mine · PATCH /proposals/:id/accept · DELETE /proposals/:id |
| Reviews | POST /projects/:projectId/review · GET /freelancers/:id/reviews |
| Users | GET /freelancers · PUT /users/profile · GET /admin/users · PATCH /admin/users/:id/block |
| Reports (aggregation) | GET /reports/my-earnings, /reports/top-freelancers, /reports/client-summary, /reports/admin-overview |

