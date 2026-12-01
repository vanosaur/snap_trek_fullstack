# SnapTrek

SnapTrek is a social travel app built as a small monorepo: a Next.js and Tailwind frontend, an Express API, Prisma, and PostgreSQL. It includes travel reels, posts, 24-hour stories, follows, bookings, saved trips, AI itinerary planning, and persisted one-to-one chat with Socket.IO.

## Features

- JWT sessions in HTTP-only cookies.
- Cloudinary media uploads for posts, stories, and reels.
- Cursor-paginated post and reel feeds, with persisted post/reel likes.
- Magic Search for finding reels from a natural-language query.
- Llama 3 itinerary generation through Groq; generated five-day plans are saved to the requesting user's account and shown on **Trip Plans**.
- PostgreSQL-backed chat delivered in real time through Socket.IO.

## Requirements

- Node.js 20 or newer and npm.
- PostgreSQL (Neon works; use a database URL with TLS enabled for hosted databases).
- A Groq API key for Magic Search and itinerary generation.
- A Cloudinary cloud name and unsigned upload preset for media upload.

## Local setup

Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env.local`. Fill in your existing database, JWT, Groq, and Cloudinary values. Do not commit either real env file.

Install and migrate the backend:

```bash
cd backend
npm install
npm run generate
npm run migrate:deploy
npm run dev
```

In a second terminal, install and start the frontend:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:3000`. The API and Socket.IO server run together at `http://localhost:8080` by default. The backend readiness endpoint is `/health/ready`.

## Environment variables

Backend: `DATABASE_URL`, `JWT_SECRET`, `PORT`, `NODE_ENV`, `GROQ_API_KEY`, `GROQ_MODEL`, and comma-separated exact `ALLOWED_ORIGINS`.

Frontend: `NEXT_PUBLIC_API_BASE_URL`, `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`, and `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`.

In production, configure the exact deployed frontend origin in `ALLOWED_ORIGINS`. The API sets secure cross-site HTTP-only cookies in production. Socket.IO uses the same API origin and session cookie. Run one backend instance unless a shared Socket.IO adapter is configured.

## Database migrations

Use `npm run migrate:deploy` to apply committed migrations. The initial historical baseline predates several models, so the later schema synchronization migration restores the existing reel, booking, follow, and chat tables idempotently for new databases; the social travel migration adds post likes and saved AI trip plans. Avoid editing migrations that have already been deployed.

## Deployment notes

- Backend: deploy the `backend` directory with `npm install --include=dev`, `npm run build`, and `npm start`; set the backend environment variables in the host dashboard. Prisma CLI is a build tool; the app uses `@prisma/client` at runtime.
- Frontend: deploy the `frontend` directory with Next.js; set the frontend environment variables in the host dashboard.
- Apply database migrations before routing traffic to the new backend version.
- Keep database URLs, JWT secrets, and Groq keys server-side. Only the Cloudinary cloud name and unsigned preset belong in public frontend variables.
