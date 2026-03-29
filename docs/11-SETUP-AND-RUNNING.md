# 11 — Setup and Running Locally

## Prerequisites

Before you start, make sure you have these installed:

| Tool | Version | How to check | Install |
|------|---------|-------------|---------|
| Node.js | 20+ | `node --version` | nodejs.org |
| pnpm | 9+ | `pnpm --version` | `npm install -g pnpm` |
| Docker Desktop | Latest | `docker --version` | docker.com |
| Git | Any | `git --version` | Usually pre-installed |

---

## Step 1: Clone the Repository

```bash
git clone https://github.com/pkreddy8223/echosoul.git
cd echosoul
```

---

## Step 2: Start Local Infrastructure (Docker)

This starts PostgreSQL, Redis, and MinIO (local S3) in Docker containers.

```bash
docker-compose up -d
```

**What this creates:**
- PostgreSQL on port `5432` (username: `echosoul`, password: `echosoul`, database: `echosoul`)
- Redis on port `6379`
- MinIO on port `9000` (API) and `9001` (web console)
  - Access key: `echosoul`
  - Secret key: `echosoul_secret`
  - MinIO console: http://localhost:9001

**Check that they're running:**
```bash
docker-compose ps
# Should show 3 containers as "Up"
```

**If you need to stop them later:**
```bash
docker-compose down
```

**If you want to wipe all data and start fresh:**
```bash
docker-compose down -v  # The -v flag removes volumes (data)
docker-compose up -d
```

---

## Step 3: Install Dependencies

From the root of the project:

```bash
pnpm install
```

This installs dependencies for ALL packages at once (api, web, shared-types) because we're using pnpm workspaces.

---

## Step 4: Set Up Environment Variables

### Backend (`apps/api`)

```bash
cp apps/api/.env.example apps/api/.env
```

The defaults in `.env.example` work out-of-the-box for local development. You only need to add real API keys if you want to test AI features:

```bash
# Edit apps/api/.env and fill in these if you have them:
ANTHROPIC_API_KEY=sk-ant-...          # Get from console.anthropic.com
OPENAI_API_KEY=sk-...                 # Get from platform.openai.com
ELEVENLABS_API_KEY=...                # Get from elevenlabs.io
PINECONE_API_KEY=...                  # Get from pinecone.io
```

**Without API keys:** Auth, soul creation, memory upload, and conversations (with placeholder responses) all work. You just won't get real AI responses.

---

## Step 5: Set Up the Database

This creates all the tables defined in `schema.prisma`:

```bash
# From the root
cd apps/api

# Generate the Prisma TypeScript client
pnpm db:generate

# Create and run the initial migration
pnpm db:migrate
# It will ask for a migration name — type: "initial_schema"
```

**What just happened:**
1. Prisma read `src/db/prisma/schema.prisma`
2. Generated SQL to create all tables
3. Ran that SQL against your local PostgreSQL
4. Generated TypeScript code in `node_modules/.prisma/client`

**To see your database visually:**
```bash
pnpm db:studio
# Opens browser at http://localhost:5555
# You can browse and edit data here
```

---

## Step 6: Run the Development Servers

Open **two terminal windows**:

### Terminal 1 — Backend

```bash
cd apps/api
pnpm dev
```

Expected output:
```
[14:00:01] INFO: Database connected successfully
[14:00:01] INFO: Redis connected
[14:00:01] INFO: EchoSoul API running on port 3001 [development]
```

### Terminal 2 — Frontend

```bash
cd apps/web
pnpm dev
```

Expected output:
```
  VITE v5.x.x  ready in 800ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

---

## Step 7: Verify Everything is Working

Open your browser and go to:
- **Frontend:** http://localhost:5173 — You should see the EchoSoul landing page
- **API health:** http://localhost:3001/api/v1/health — Should return `{"status":"ok"}`
- **MinIO console:** http://localhost:9001 — S3-compatible storage UI
- **Prisma Studio:** http://localhost:5555 (if running) — Database browser

---

## Running All Apps at Once (Turborepo)

From the root, you can run all apps in parallel:

```bash
pnpm dev
# This runs `dev` in all workspaces simultaneously
```

---

## Common Issues and Fixes

### "Cannot connect to database"
```
Error: Can't reach database server at localhost:5432
```
**Fix:** PostgreSQL isn't running. Run `docker-compose up -d`.

---

### "Port 3001 already in use"
```
Error: listen EADDRINUSE: address already in use :::3001
```
**Fix:** Kill whatever's using port 3001:
```bash
# Find the process:
lsof -i :3001
# Kill it:
kill -9 <PID>
```

---

### "Environment variable validation failed"
```
Error: Invalid environment variables: { JWT_ACCESS_SECRET: ... }
```
**Fix:** Your `.env` file is missing or has wrong values. Copy from `.env.example`:
```bash
cp apps/api/.env.example apps/api/.env
```

---

### "Prisma Client not generated"
```
Error: @prisma/client did not initialize yet
```
**Fix:**
```bash
cd apps/api
pnpm db:generate
```

---

### "pnpm: command not found"
**Fix:**
```bash
npm install -g pnpm
```

---

### Redis connection errors
```
Error: connect ECONNREFUSED 127.0.0.1:6379
```
**Fix:** Redis isn't running. Run `docker-compose up -d`.

---

## Running the Backend Tests

```bash
cd apps/api
pnpm test
```

---

## Making a Production Build

```bash
# From the root
pnpm build
```

This compiles TypeScript to JavaScript for all apps. Output goes to `apps/*/dist/`.

---

## Project Scripts Reference

### Root (`package.json`)
| Script | What it does |
|--------|-------------|
| `pnpm dev` | Start all apps in dev mode |
| `pnpm build` | Build all apps for production |
| `pnpm test` | Run all tests |
| `pnpm db:generate` | Regenerate Prisma client |
| `pnpm db:migrate` | Run database migrations |
| `pnpm db:studio` | Open Prisma Studio |

### Backend (`apps/api`)
| Script | What it does |
|--------|-------------|
| `pnpm dev` | Start with hot reload (tsx watch) |
| `pnpm build` | Compile TypeScript |
| `pnpm start` | Run compiled JS |
| `pnpm test` | Run Vitest tests |

### Frontend (`apps/web`)
| Script | What it does |
|--------|-------------|
| `pnpm dev` | Start Vite dev server |
| `pnpm build` | Build for production |
| `pnpm preview` | Preview the production build |

---

## Testing the API Manually

You can test the API with `curl` or a tool like Postman/Insomnia.

### Register a user:
```bash
curl -X POST http://localhost:3001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","fullName":"Test User"}'
```

### Login:
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
# Copy the accessToken from the response
```

### Create a soul:
```bash
curl -X POST http://localhost:3001/api/v1/souls \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE" \
  -d '{"displayName":"Dad","relationship":"parent","bio":"Loved fishing and woodworking"}'
```

### List souls:
```bash
curl http://localhost:3001/api/v1/souls \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN_HERE"
```
