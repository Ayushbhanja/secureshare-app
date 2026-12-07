# SecureShare — Intelligent Data Loss Prevention (DLP) Platform

Full-stack DLP inspection, sanitization, and controlled sharing platform built with React, Tailwind CSS, Express, and MongoDB.

## Features

- **Intelligent DLP Engine**: Regex rules (API keys, AWS keys, GitHub tokens, DB URIs, private keys, passwords, JWTs, emails, phones), Luhn-verified credit card detection, and Shannon high-entropy secret scanning.
- **Auto-Redaction & Risk Scoring**: Weighted risk score (`0-100`), configurable block/redact thresholds, and masked output previews (raw secrets are never stored in MongoDB).
- **SecureShare Links**: Generate time-bound, view-capped public sharing links (`/share/:token`) that expose only sanitized/masked content, with one-click revocation.
- **Security Alerts & Admin Console**: Immutable `SecurityEvent` audit log, admin incident triage (`open` / `investigating` / `resolved` / `false_positive`), RBAC user management, and live DLP policy configuration.

## Local Development

```bash
# 1. Install dependencies for root/server/client
npm run install:all

# 2. Configure environment variables
# Copy server/.env.example -> server/.env and update MONGO_URI if needed

# 3. Start backend & frontend in separate terminals
npm run dev:server
npm run dev:client

# 4. Run unit tests
npm test

# 5. (Optional) Seed or promote an admin user
npm run seed:admin
```

## Deployment Options

### Option 1: Docker Compose (Recommended for Self-Hosting / VPS)

```bash
docker compose up --build -d
```

App runs on `http://localhost:5000` (Express serves the built React app and `/api/v1` on a single origin with MongoDB 7).

### Option 2: Render (1-Click Unified Web Service + MongoDB Atlas)

1. Push this repository to GitHub.
2. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas) and copy your `MONGO_URI`.
3. In Render, click **New + -> Blueprint** and select this repo (`render.yaml` is pre-configured).
4. Set `MONGO_URI` and `CLIENT_ORIGIN` (your Render `https://<app>.onrender.com` URL).

### Option 3: Decoupled (Vercel Frontend + Render/Railway Backend)

- **Backend**: Deploy `server/` with `SERVE_CLIENT=false`, `COOKIE_SAME_SITE=none`, `NODE_ENV=production`, and `CLIENT_ORIGIN=https://<your-vercel-domain>`.
- **Frontend**: Deploy `client/` on Vercel (`client/vercel.json` handles SPA rewrites) with `VITE_API_URL=https://<your-api-domain>/api/v1`.
