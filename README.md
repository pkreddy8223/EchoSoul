# EchoSoul

> Keep the connection alive. Talk with loved ones through AI-powered memory.

EchoSoul creates an AI presence from the voice recordings, messages, letters, and memories of people who have passed away — allowing you to have text and voice conversations with a digital version of them.

---

## Quick Start

```bash
# 1. Start infrastructure
docker-compose up -d

# 2. Install dependencies
pnpm install

# 3. Set up backend environment
cp apps/api/.env.example apps/api/.env

# 4. Set up the database
cd apps/api && pnpm db:generate && pnpm db:migrate

# 5. Run everything
pnpm dev
```

Web app: http://localhost:5173 | API: http://localhost:3001

---

## Documentation

Full documentation is in the [`/docs`](./docs/) folder.

| Doc | What it covers |
|-----|---------------|
| [docs/01-IDEA-AND-VISION.md](./docs/01-IDEA-AND-VISION.md) | What EchoSoul is and why it exists |
| [docs/02-ARCHITECTURE.md](./docs/02-ARCHITECTURE.md) | System design — how everything connects |
| [docs/03-TECH-STACK.md](./docs/03-TECH-STACK.md) | Every technology and why we chose it |
| [docs/04-PROJECT-STRUCTURE.md](./docs/04-PROJECT-STRUCTURE.md) | Every file and folder explained |
| [docs/05-DATABASE.md](./docs/05-DATABASE.md) | Database schema — every table and column |
| [docs/06-BACKEND-API.md](./docs/06-BACKEND-API.md) | All API endpoints with examples |
| [docs/07-WEBSOCKET.md](./docs/07-WEBSOCKET.md) | Real-time communication (Socket.io) |
| [docs/08-FRONTEND.md](./docs/08-FRONTEND.md) | React app — pages, components, state |
| [docs/09-AI-AND-VOICE.md](./docs/09-AI-AND-VOICE.md) | How RAG, personas, and voice cloning work |
| [docs/10-SAFETY-AND-ETHICS.md](./docs/10-SAFETY-AND-ETHICS.md) | Safety features and ethical design |
| [docs/11-SETUP-AND-RUNNING.md](./docs/11-SETUP-AND-RUNNING.md) | Detailed setup guide |
| [docs/12-FEATURE-ROADMAP.md](./docs/12-FEATURE-ROADMAP.md) | MVP → V2 → V3 feature plan |
| [docs/13-GLOSSARY.md](./docs/13-GLOSSARY.md) | Definitions of every term used |

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Web Frontend | React 18 + TypeScript + Vite + Tailwind CSS |
| Mobile (V2) | React Native + Expo |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL via Prisma ORM |
| Vector DB | Pinecone |
| Cache / Queues | Redis + BullMQ |
| File Storage | AWS S3 (MinIO locally) |
| AI Conversation | Anthropic Claude API |
| Voice Cloning | ElevenLabs |
| Speech-to-Text | OpenAI Whisper |
| Real-time | Socket.io |
| Monorepo | pnpm workspaces + Turborepo |

---

## Project Structure

```
EchoSoul/
├── apps/
│   ├── api/          Node.js backend
│   ├── web/          React web app
│   └── mobile/       React Native (V2)
├── packages/
│   └── shared-types/ TypeScript types shared across apps
├── docs/             All documentation
└── docker-compose.yml  Local infrastructure
```

---

## Important Note

EchoSoul uses AI to *simulate* conversations — not to actually contact deceased people. The app always displays a disclosure banner during conversations. Please read [docs/10-SAFETY-AND-ETHICS.md](./docs/10-SAFETY-AND-ETHICS.md) for our full approach to responsible design.

---

*Built with care for people in grief.*
