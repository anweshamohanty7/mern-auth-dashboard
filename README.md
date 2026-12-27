# MERN Authentication & Personal Dashboard

A clean, beginner-friendly MERN application that implements:

- User registration with client-side and server-side validation
- MongoDB storage with Mongoose
- Password hashing with bcrypt
- Login and logout using JWT in an HTTP-only cookie
- Email OTP verification
- Forgot-password and password-reset flow
- Protected, personalised dashboard

## Tech stack

- Frontend: React, Vite, React Router, plain CSS
- Backend: Node.js, Express
- Database: MongoDB + Mongoose
- Authentication: JWT + bcryptjs + HTTP-only cookies
- Email: Nodemailer (SMTP)

## Project structure

```text
mern-auth-dashboard/
├── client/
│   ├── src/
│   │   ├── components/        # Reusable layout and route protection
│   │   ├── context/           # Authentication state
│   │   ├── pages/             # Register, login, verification, reset, dashboard
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
└── README.md
```

## Requirements

- Node.js 18 or later
- MongoDB Community Server or a MongoDB Atlas database
- SMTP credentials for sending real verification/reset emails

## Setup

### 1. Configure the backend

```bash
cd server
cp .env.example .env
npm install
```

Update `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/mern_auth_dashboard
JWT_SECRET=replace_this_with_a_long_random_secret
CLIENT_URL=http://localhost:5173
NODE_ENV=development

# SMTP settings (example: Gmail App Password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-16-character-app-password
EMAIL_FROM="MERN App <your-email@gmail.com>"
```

For Gmail, enable 2-Step Verification and create an App Password. Do not use your normal Gmail password. If SMTP is not configured, the server prints the OTP to its terminal in development mode so you can test the flow.

### 2. Install and run

From the project root:

```bash
npm install
npm run install:all
npm run dev
```

Open **http://localhost:5173**.

The API runs on **http://localhost:5000**.

If you prefer separate terminals:

```bash
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm run dev
```

## User flow

1. Register with name, email and password.
2. Enter the 6-digit OTP sent to your email. In development without SMTP, read it in the backend terminal.
3. Log in after email verification.
4. View the protected personal dashboard.
5. Use Forgot password on the login page, then enter the reset OTP and a new password.
6. Log out using the dashboard button.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Create account and send verification OTP |
| POST | `/api/auth/verify-email` | Verify email with OTP |
| POST | `/api/auth/resend-verification` | Resend verification OTP |
| POST | `/api/auth/login` | Login and set auth cookie |
| POST | `/api/auth/logout` | Clear auth cookie |
| GET | `/api/auth/me` | Get current signed-in user |
| POST | `/api/auth/forgot-password` | Send password reset OTP |
| POST | `/api/auth/reset-password` | Verify reset OTP and change password |

## Security notes

- Passwords are hashed; plaintext passwords are never stored.
- JWT is stored in an HTTP-only cookie, not localStorage.
- OTPs are stored as SHA-256 hashes and expire after 10 minutes.
- Password reset OTPs are single-use.
- The API uses Helmet, rate limiting, CORS allow-listing and server-side validation.
- Use HTTPS, a strong JWT secret, production SMTP, secure cookie settings and a managed database in production.
- For a public production deployment, add CSRF protection, structured logging, monitoring, automated tests and a formal privacy/retention policy.

## Simple system architecture

```mermaid
flowchart LR
    U[User / Browser] -->|React UI| F[React Frontend]
    F -->|HTTPS JSON + Cookie| A[Express REST API]
    A --> M[(MongoDB)]
    A -->|OTP email| E[SMTP Email Provider]
    A -->|JWT validation| A
```

## 10,000 concurrent users: architecture discussion

For a larger workload, avoid running the application as one process on one server:

1. Deploy multiple stateless Express API instances behind a cloud load balancer.
2. Use a managed MongoDB replica set or sharded cluster, indexes, connection pooling and query monitoring.
3. Add Redis for rate-limit counters, short-lived OTP/session-related data and caching where appropriate.
4. Move email delivery to a queue (for example, a managed queue) and background workers so email latency does not block API requests.
5. Use a CDN for static React assets and object storage for uploaded files.
6. Add autoscaling, health checks, centralized logs, metrics, tracing, backups and disaster recovery.
7. Load-test realistic login, registration and dashboard traffic before choosing instance/database sizes.

Cloud computing helps by providing on-demand compute, managed databases, load balancing, autoscaling, CDN, queues, monitoring and geographically distributed infrastructure. It improves elasticity and availability, but it does not automatically make an application scalable: database design, indexes, caching, queueing and load testing remain essential.
