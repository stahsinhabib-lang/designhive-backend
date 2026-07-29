# DesignHive BD — Backend API

Express + Mongoose + JWT backend for the DesignHive BD agency admin system.

## Setup

```bash
npm install
cp .env.example .env
# then edit .env: fill in your real MongoDB Atlas password and a strong JWT_SECRET
npm run dev   # requires nodemon (in devDependencies)
# or
npm start
```

Server runs at `http://localhost:5000` by default. Visiting `/` returns a health check.

## Your MongoDB Atlas connection

Your connection string had `<username>` / `<password>` placeholders left in from Atlas's
"Connect" dialog — those angle brackets need to be removed, and it's worth adding a
database name so Mongoose doesn't default to a database called `test`:

```
mongodb+srv://ts8389197_db_user1:YOUR_REAL_PASSWORD@cluster0.7krbmjo.mongodb.net/designhive_bd?appName=Cluster0
```

Two things to check in Atlas before it will connect:
1. **Database Access** → confirm the user `ts8389197_db_user1` exists and its password matches what you put in `.env`.
2. **Network Access** → add the IP address of wherever you're running this server (or `0.0.0.0/0` while developing, then narrow it later).

`tahsin` as a password is easy to guess since it's your own name — consider rotating it
in Atlas, especially since it was shared in plain text in this chat.

## Testing

```bash
npm test
```

This runs `test/api.test.js` — 30 tests covering register/login/JWT auth, and full
CRUD + access-control checks for portfolio, pricing, testimonials (submit → pending →
approve → public visibility), and contact requests (submit → list/sort → status update
→ delete).

The tests run against an in-memory stand-in for the Mongoose models
(`test/fakeModels.js`) rather than a live database — this project was built in a
sandboxed environment with no network access to MongoDB Atlas or to download a local
MongoDB binary, so this was the only way to exercise the real controllers, routes, and
middleware end-to-end. The stand-in mirrors the exact Mongoose calls each controller
makes (`create`, `find`, `findById`, `findByIdAndUpdate`, `findByIdAndDelete`, chained
`.sort()`, plus bcrypt hashing for Admin) — but it is not a substitute for testing
against real MongoDB. Run `npm run dev` and click through the site (or hit the API with
curl/Postman) once your `.env` is filled in, to confirm it behaves the same way against
your real Atlas cluster.

## Creating your first admin

There's no seed script — register the first admin through the API itself:

```
POST /api/auth/register
{ "name": "Tahsin", "email": "you@designhivebd.com", "password": "yourpassword" }
```

Consider removing or protecting the `/register` route once your admin account(s) exist,
since as written it's open to anyone who finds it.

## Auth

All protected routes expect:
```
Authorization: Bearer <token>
```
Token is returned from `/api/auth/register` and `/api/auth/login`.

| Method | Route | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Create an admin account |
| POST | /api/auth/login | Public | Log in, returns JWT |
| GET | /api/auth/me | Private | Get current admin profile |

## Portfolio

| Method | Route | Access | Description |
|---|---|---|---|
| GET | /api/portfolio | Public | Published items only |
| GET | /api/portfolio/admin/all | Private | All items, any status |
| GET | /api/portfolio/:id | Public | Single item |
| POST | /api/portfolio | Private | Create item |
| PUT | /api/portfolio/:id | Private | Update item |
| DELETE | /api/portfolio/:id | Private | Delete item |

Fields: `title, description, category, projectUrl, status`
`category`: Logo / Branding / Social Media / Print / Packaging / Web / Other
`status`: draft / published / archived

## Testimonials

| Method | Route | Access | Description |
|---|---|---|---|
| GET | /api/testimonials | Public | Approved testimonials only |
| POST | /api/testimonials | Public | Client submits a testimonial |
| GET | /api/testimonials/admin/all | Private | All testimonials, approved or not |
| PATCH | /api/testimonials/:id/approve | Private | Approve a testimonial |
| DELETE | /api/testimonials/:id | Private | Delete a testimonial |

Fields: `name, role, quote, approved`

## Contact / Client Requests

| Method | Route | Access | Description |
|---|---|---|---|
| POST | /api/contact | Public | Client submits a request |
| GET | /api/contact?status=new&sort=-createdAt | Private | List/sort/filter requests |
| GET | /api/contact/:id | Private | Single request |
| PUT | /api/contact/:id | Private | Update a request (e.g. status) |
| DELETE | /api/contact/:id | Private | Delete a request |

Fields: `clientName, email, budget, brief, status`
`status`: new / in_review / contacted / closed

## Pricing

| Method | Route | Access | Description |
|---|---|---|---|
| GET | /api/pricing | Public | List all packages |
| POST | /api/pricing | Private | Create package |
| PUT | /api/pricing/:id | Private | Update package |
| DELETE | /api/pricing/:id | Private | Delete package |

Fields: `tier, amount, unit, features[], featured, order`

## Notes

- All responses follow `{ success, data }` or `{ success, message }` shape.
- Errors return `{ success: false, message }` with an appropriate HTTP status
  (400 validation, 401 auth, 403 forbidden, 404 not found, 409 conflict, 500 server).
- CORS origins are read from `CLIENT_ORIGIN` in `.env` (comma-separated). Defaults to
  allow all origins if unset — lock this down before deploying.
- This API has no rate limiting or request logging built in — consider adding
  `express-rate-limit` and `morgan` before production use.
