# TutionGrid-Backend

REST API backend for **TuitionGrid**, built with **NestJS**, **TypeScript**, **MongoDB Atlas**, **Mongoose**, **JWT**, **bcrypt**, and **Swagger**.

> **Roles Supported:** Strictly `ADMIN` and `TUTOR`. Unauthenticated visitors cannot access tuitions, profiles, applications, or enquiries. Public registration always creates a `TUTOR` account.

## Setup & Installation

```bash
npm install
cp .env.example .env
```

Fill in `.env`:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/tuitiongrid?retryWrites=true&w=majority
JWT_SECRET=<strong-random-secret>
JWT_EXPIRES_IN=7d
PORT=3000
FRONTEND_URL=http://localhost:5173

# Only required when creating the initial Admin account:
ADMIN_NAME=TuitionGrid Admin
ADMIN_EMAIL=admin@yourdomain.com
ADMIN_PASSWORD=<min-8-chars>
```

## Create the Initial Admin Account

Public `/auth/register` never allows creating an `ADMIN`. Run the controlled seed script once:

```bash
npm run seed:admin
```

## Run & Test

```bash
# Development (watch mode)
npm run start:dev

# Unit tests
npm test

# Production build & start
npm run build
npm run start:prod
```

Swagger interactive API docs: **`http://localhost:3000/api/docs`**

## API Endpoints

| Module | Method | Endpoint | Access |
| --- | --- | --- | --- |
| Auth | `POST` | `/auth/register` | Public (creates `TUTOR`) |
| Auth | `POST` | `/auth/login` | Public |
| Auth | `GET` | `/auth/profile` | Authenticated |
| Tutors | `GET` | `/tutors` | `ADMIN` |
| Tutors | `GET` | `/tutors/profile` | `TUTOR` |
| Tutors | `PUT` | `/tutors/profile` | `TUTOR` |
| Tutors | `GET` | `/tutors/:id` | `ADMIN` or owner |
| Tutors | `PATCH` | `/tutors/:id/verification` | `ADMIN` |
| Tuitions | `GET` | `/tuitions` | `ADMIN` (all), `TUTOR` (`Active` only) |
| Tuitions | `GET` | `/tuitions/:id` | `ADMIN` (all), `TUTOR` (`Active` only) |
| Tuitions | `POST` | `/tuitions` | `ADMIN` |
| Tuitions | `PUT` | `/tuitions/:id` | `ADMIN` |
| Tuitions | `PATCH` | `/tuitions/:id/status` | `ADMIN` |
| Tuitions | `DELETE` | `/tuitions/:id` | `ADMIN` |
| Applications | `POST` | `/applications` | `TUTOR` |
| Applications | `GET` | `/applications/my-applications` | `TUTOR` |
| Applications | `GET` | `/applications` | `ADMIN` |
| Applications | `PATCH` | `/applications/:id/status` | `ADMIN` |
| Enquiries | `POST` | `/enquiries` | `TUTOR` |
| Enquiries | `GET` | `/enquiries/my-enquiries` | `TUTOR` |
| Enquiries | `GET` | `/enquiries` | `ADMIN` |
| Enquiries | `PATCH` | `/enquiries/:id/status` | `ADMIN` |
| Admin | `GET` | `/admin/dashboard` | `ADMIN` |
| Admin | `GET` | `/admin/users` | `ADMIN` |
| Admin | `GET` | `/admin/tutors` | `ADMIN` |
| Admin | `GET` | `/admin/applications` | `ADMIN` |

## Frontend Integration Notes

- Set `FRONTEND_URL=http://localhost:5173` (or comma-separated origins for production).
- Attach `Authorization: Bearer <accessToken>` on all protected requests.
- Error responses use a consistent JSON format:
  `{ "success": false, "statusCode", "error", "message", "path", "timestamp" }`.
