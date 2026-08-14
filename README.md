# SecureBallot

SecureBallot is a full-stack anonymous voting system built with React, Node.js, Express, and MongoDB. It uses Linkable Ring Signatures to allow approved voters to cast anonymous ballots while still preventing duplicate voting.

The system is designed around a controlled election workflow. Voters register with an email and password, administrators approve voter accounts, administrators create the ballot, and approved voters cast signed anonymous votes from their browser.

## Features

- Email and password registration for voters
- Admin approval before a voter can participate
- Admin-managed ballot contests and candidates
- Anonymous voting with Linkable Ring Signatures
- Duplicate vote detection using a linkability tag
- Backend validation for ballot choices
- Input validation and request sanitization against common NoSQL injection payloads
- Admin controls for registration and voting phases
- Results view based on accepted anonymous ballots

## Architecture

```text
frontend/
  React application for voters and administrators

backend/
  Express API, MongoDB models, authentication, election controls, and signature verification
```

Main backend areas:

- `controllers/admin.js`: admin login, phase controls, and result counting
- `controllers/roll.js`: voter registration, login, approval support, key binding, and ring generation
- `controllers/contest.js`: ballot contest and candidate management
- `controllers/ballotBox.js`: ballot validation, signature verification, and vote storage
- `services/lrs.js`: Linkable Ring Signature verification
- `middlewares/cleanReq.js`: rejects suspicious request keys such as `$` and dotted fields
- `middlewares/requireAdmin.js`: protects admin-only routes
- `middlewares/requireUser.js`: protects voter-only actions

## Voting Flow

1. A voter registers with name, email, and password.
2. An administrator approves the voter.
3. The voter logs in after approval.
4. The browser creates a local cryptographic keypair.
5. The public key is stored on the server; the private key stays in the browser.
6. An administrator creates contests and candidates.
7. When voting opens, the voter selects candidates.
8. The frontend requests a ring of public keys from the backend.
9. The frontend signs the ballot with a Linkable Ring Signature.
10. The backend verifies the signature and validates the choices.
11. The backend rejects duplicate linkability tags.
12. The accepted ballot is stored without the voter identity.

## API Overview

### Public and Voter Routes

```text
GET  /api/election
GET  /api/voters
POST /api/voters
POST /api/auth/voters/login
PUT  /api/voters/me/key
POST /api/rings
GET  /api/contests
GET  /api/ballots/schema
POST /api/ballots
```

### Admin Routes

```text
POST   /api/auth/admin/login
PATCH  /api/election
GET    /api/admin/voters
PATCH  /api/voters/:id/approval
POST   /api/contests
DELETE /api/contests/:id
GET    /api/results
```

## Environment Variables

Create `backend/.env`:

```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/securevote
JWT_SECRET=replace_with_a_strong_secret
FRONTEND_ORIGIN=http://localhost:5173
```

Create `frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:3000
```

## Local Setup

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

Start MongoDB locally, then create the first admin account:

```bash
cd ../backend
node run.js
```

Start the backend:

```bash
node server.js
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open:

```text
http://localhost:5173
```

## Default Admin Seed

The development seed script creates or updates this admin account:

```text
email: admin@test.com
password: admin123
```

Change this before using the project outside local development.

## Security Notes

- Voter passwords are hashed with bcrypt before storage.
- Admin and voter sessions use JWTs.
- Admin-only actions require a valid admin token.
- Voter key binding requires a valid approved voter token.
- Request payloads are checked for suspicious keys commonly used in NoSQL injection attempts.
- Ballot submissions are validated against the backend-managed contest list.
- The private voting key remains in the browser and is not sent to the backend.

## Limitations

- The browser that creates the private voting key must be used to vote.
- This is an educational implementation of Linkable Ring Signature voting and should be audited before production use.
- Operational protections such as HTTPS, deployment hardening, monitoring, and database access controls must be configured separately.
