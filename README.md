# Smart Community Portal

The portal frontend is now a Vite + React + TypeScript application styled with Tailwind CSS. The original static pages and assets are retained while the React app becomes the active entry point.

## Frontend

Install Node.js, then run:

```powershell
npm install
npm run dev
```

Set `VITE_API_URL=http://localhost:8000/api` in `.env` when the Django API is running. Without it, report forms persist to browser local storage so the UI remains usable during frontend development.

## Current architecture

- Public routes remain available without signing in; the public header intentionally has no admin link.
- `/admin/login` is a dedicated staff sign-in screen and `/admin/*` uses an independent responsive operations layout.
- The admin shell asks `GET /api/auth/me/` to establish a session. It does not read or write a frontend authentication flag.
- API calls are centralized in `src/lib/api/`. Public report submissions retain the local-storage fallback only when no API URL is configured.

## Backend

See `backend/README.md` for the Django REST setup. The planned API contract starts with `POST /api/reports/`.
