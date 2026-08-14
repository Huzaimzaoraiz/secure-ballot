# SecureBallot Frontend

This folder contains the React frontend for SecureBallot.

The application provides:

- Voter registration with email and password
- Voter login after admin approval
- Local voting key generation in the browser
- Backend-driven ballot rendering
- Anonymous ballot submission using a Linkable Ring Signature
- Admin login, voter approval, ballot setup, phase controls, and results

## Development

Create `frontend/.env`:

```env
VITE_BACKEND_URL=http://localhost:3000
```

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run lint checks:

```bash
npm run lint
```

## Main Screens

- `/`: voter registration and voter login
- `/vote`: approved voter ballot screen
- `/voters`: approved voter roll
- `/admin/login`: admin login route
- `/admin/dashboard`: voter approvals, contest setup, and election phase controls
- `/admin/results`: election results

The admin login route is intentionally not linked in the public navigation unless an admin session already exists.
