# Event Registration System

A simple academic web application built with HTML, CSS, Vanilla JavaScript, Node.js, Express.js and MongoDB Atlas.

## 1. Requirements

- Node.js 20 or newer
- npm
- MongoDB Atlas account and database user
- Git (for version control)

## 2. Setup

1. Extract the project ZIP and open the folder in VS Code.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`.
4. In MongoDB Atlas, create a cluster, create a database user, and allow your development IP in Network Access. Copy the Node.js connection string into `MONGODB_URI`. Replace the username, password and cluster placeholders. URL-encode special characters in the database password.
5. Generate a long random session secret and put it in `SESSION_SECRET`.
6. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and a strong `ADMIN_PASSWORD` in `.env`.
7. Create the first admin account:

   ```bash
   npm run seed:admin
   ```

8. Start the server:

   ```bash
   npm run dev
   ```

9. Open `http://localhost:3000`.

## 3. Login

- Register a normal user from the Register page.
- Sign in with the admin email/password configured in `.env` to access the admin dashboard.
- Do not expose the admin password or `.env` file in GitHub or screenshots.

## 4. Main API routes

| Method | URL | Purpose | Access |
|---|---|---|---|
| GET | `/api/csrf-token` | Get CSRF token | Public |
| POST | `/api/auth/register` | Create user account | Public |
| POST | `/api/auth/login` | Log in | Public |
| POST | `/api/auth/logout` | Log out | Authenticated |
| GET | `/api/me` | Current user | Authenticated |
| GET | `/api/events` | List upcoming events | Public |
| GET | `/api/events/:id` | Event details | Public |
| POST | `/api/events` | Create event | Admin |
| PUT | `/api/events/:id` | Update event | Admin |
| DELETE | `/api/events/:id` | Delete event | Admin |
| GET | `/api/registrations/mine` | Current user's registrations | Authenticated |
| POST | `/api/registrations/:eventId` | Register for event | Authenticated |
| DELETE | `/api/registrations/:registrationId` | Cancel own registration | Authenticated |

All state-changing API calls require the CSRF token in the `X-CSRF-Token` header. The included frontend obtains and sends it automatically.

## 5. Database collections

- `users`: name, email, passwordHash, role, timestamps.
- `events`: title, description, date, venue, seatLimit, seatsAvailable, createdBy, timestamps.
- `registrations`: user, event, timestamps. A unique compound index prevents duplicate registrations.
- `sessions`: managed by connect-mongo.

## 6. Security controls

- Passwords are hashed with bcrypt (12 salt rounds); plaintext passwords are never stored.
- Session cookies are HttpOnly, SameSite=Lax and Secure in production.
- Session ID is regenerated after successful login and registration.
- Admin routes use server-side role authorization.
- Registration cancellation filters by both registration ID and the logged-in user ID.
- Event registration uses a MongoDB transaction and an atomic conditional seat decrement to avoid overselling. MongoDB Atlas supports transactions on replica-set clusters.
- Server-side allowlist validation, length limits and ObjectId validation are applied.
- NoSQL query operators are not accepted as user-supplied filters.
- Helmet security headers and Content Security Policy are enabled.
- Frontend renders user-provided event text using `textContent`, not HTML insertion.
- Authentication endpoints are rate-limited.
- Secrets are read from `.env`; `.env` is ignored by Git.

## 7. Git workflow required by the assignment

Do not fake commit history. Create real commits as you develop:

```bash
git init
git add .
git commit -m "Initial working event registration system"
```

After the initial working version, make and commit at least two meaningful improvements. Suggested sequence:

```bash
git add .
git commit -m "Add server-side validation and role-based access control"

git add .
git commit -m "Prevent duplicate registrations and seat overbooking"
```

Only use these messages after you have actually made and tested the corresponding changes. Push the repository to GitHub. Verify `.env` is not tracked (`git status` and `git check-ignore .env`).

## 8. Deployment outline (Render)

1. Push the project to GitHub.
2. In Render, create a new Web Service and connect the repository.
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables from your local `.env` to Render's Environment settings. Use `NODE_ENV=production`, a strong `SESSION_SECRET`, and your Atlas connection string.
6. In Atlas Network Access, configure access for the deployment host according to your security requirements.
7. Deploy and test registration, login, admin CRUD, seat decrement/increment, and authorization on the live URL.
8. Run the admin seed script against the production database using a secure one-off shell or local command with the production environment variables. Do not put admin credentials in source code.

## 9. Important testing checklist

- [ ] User can register and log in.
- [ ] Password is stored as a hash.
- [ ] User cannot create/update/delete events.
- [ ] Admin can create, update and delete events.
- [ ] User can register only once for an event.
- [ ] Full events reject registration.
- [ ] Seats decrease on registration and increase on cancellation.
- [ ] User cannot cancel another user's registration.
- [ ] Browser and server validation both work.
- [ ] CSRF protection rejects a missing/invalid token.
- [ ] `.env` is not committed.
- [ ] Production deployment uses HTTPS and secure cookies.

## Notes

This is a complete starter implementation for the assignment scope. Before submission, run it with your own Atlas credentials, test every checklist item, capture genuine screenshots, complete the report with your actual deployment URL and commit hashes, and document any changes you make.
