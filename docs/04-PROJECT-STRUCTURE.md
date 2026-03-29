# 04 — Project Structure (Every File and Folder Explained)

## Root Directory

```
EchoSoul/                          ← The root of the entire project (git repository)
├── apps/                          ← All runnable applications
│   ├── api/                       ← The backend Node.js server
│   ├── web/                       ← The React web app
│   └── mobile/                    ← React Native mobile app (V2 — not yet built)
├── packages/                      ← Shared code used by multiple apps
│   └── shared-types/              ← TypeScript type definitions shared by api + web + mobile
├── docs/                          ← 📖 You are here — all project documentation
├── docker-compose.yml             ← Local dev infrastructure (Postgres, Redis, MinIO)
├── package.json                   ← Root workspace config (scripts that run across all apps)
├── pnpm-workspace.yaml            ← Tells pnpm which folders are workspaces
├── turbo.json                     ← Turborepo config (build pipeline ordering)
├── tsconfig.base.json             ← Base TypeScript config inherited by all apps
├── .env.example                   ← Template for environment variables (copy to .env)
├── .gitignore                     ← Files git should not track (node_modules, .env, etc.)
└── .prettierrc                    ← Code formatting rules (single quotes, no semicolons)
```

---

## `packages/shared-types/`

Shared TypeScript interfaces. Any type used in both the frontend and backend lives here.

```
packages/shared-types/
├── package.json                   ← Package name: @echosoul/shared-types
├── tsconfig.json                  ← TypeScript config for this package
└── src/
    ├── index.ts                   ← Exports everything: re-exports user, soul, conversation
    ├── user.ts                    ← User, AuthTokens, LoginRequest, RegisterRequest types
    ├── soul.ts                    ← Soul, MemoryItem, ConsentRecord types + enums
    └── conversation.ts            ← Conversation, Message, WebSocket event types
```

**Why is this important?**
If you change the `Soul` type (add a field), you change it in ONE place and both the frontend and backend automatically reflect the change. No sync issues.

---

## `apps/api/` — The Backend

```
apps/api/
├── package.json                   ← Dependencies (express, prisma, socket.io, etc.)
├── tsconfig.json                  ← TypeScript config (extends base, uses CommonJS modules)
├── .env.example                   ← Backend-specific env vars template
│
└── src/                           ← All source code
    ├── index.ts                   ← 🚀 Entry point: starts HTTP server + Socket.io
    ├── app.ts                     ← Express app factory (middleware + routes setup)
    ├── socket.ts                  ← Socket.io server setup and event handlers
    │
    ├── config/                    ← External service clients and configuration
    │   ├── environment.ts         ← 🔑 Validates all env vars with Zod. App won't start with missing vars.
    │   ├── database.ts            ← Prisma client singleton + connect/disconnect
    │   ├── redis.ts               ← Redis/ioredis client singleton
    │   └── s3.ts                  ← AWS S3 client (uses MinIO endpoint in dev)
    │
    ├── middleware/                ← Express middleware (runs before route handlers)
    │   ├── auth.ts                ← JWT verification. Adds user info to request object.
    │   ├── errorHandler.ts        ← Global error handler. Converts AppError to HTTP response.
    │   ├── rateLimiter.ts         ← Limits requests per IP/user (prevents abuse)
    │   └── grievingSafety.ts      ← 🛡️ Session time limits + crisis keyword detection
    │
    ├── routes/                    ← URL routing (which controller handles which URL)
    │   ├── index.ts               ← Aggregates all routes under /api/v1
    │   ├── auth.routes.ts         ← /auth/register, /auth/login, etc.
    │   ├── souls.routes.ts        ← /souls, /souls/:id, /souls/:id/consent
    │   ├── memories.routes.ts     ← /souls/:id/memories, upload-url, etc.
    │   ├── conversations.routes.ts← /conversations, /conversations/:id/messages
    │   └── wellbeing.routes.ts    ← /wellbeing/status, /wellbeing/resources
    │
    ├── controllers/               ← Handle HTTP requests and send responses
    │   ├── auth.controller.ts     ← register(), login(), refresh(), logout()
    │   ├── souls.controller.ts    ← list(), get(), create(), update(), remove(), readiness()
    │   ├── memories.controller.ts ← getPresignedUrl(), register(), list(), remove()
    │   └── conversations.controller.ts ← start(), list(), getMessages(), end(), note()
    │
    ├── services/                  ← Business logic (what the app actually does)
    │   ├── auth/
    │   │   ├── auth.service.ts    ← registerUser(), loginUser(), refreshTokens(), logoutUser()
    │   │   └── token.service.ts   ← signAccessToken(), verifyAccessToken(), rotateRefreshToken()
    │   │
    │   ├── soul/
    │   │   └── soul.service.ts    ← listSouls(), getSoul(), createSoul(), getSoulReadiness()
    │   │
    │   ├── memory/
    │   │   └── memory.service.ts  ← getUploadUrl(), registerMemory(), deleteMemory()
    │   │   (TODO: memoryIngestion.service.ts, vectorStore.service.ts — Week 3-4)
    │   │
    │   ├── voice/
    │   │   (TODO: voiceClone.service.ts, tts.service.ts — Week 9-10)
    │   │
    │   ├── conversation/
    │   │   └── conversation.service.ts ← startConversation(), endConversation(), getMessages()
    │   │   (TODO: llm.service.ts, promptBuilder.service.ts, contextRetriever.service.ts — Week 5-6)
    │   │
    │   └── wellbeing/
    │       (TODO: usageMonitor.service.ts, resources.service.ts)
    │
    ├── db/
    │   └── prisma/
    │       └── schema.prisma      ← 📊 THE database schema. Defines all tables and relationships.
    │
    ├── workers/                   ← Background job processors (BullMQ workers — TODO)
    │
    └── utils/
        ├── AppError.ts            ← Custom error class (AppError extends Error with statusCode)
        └── logger.ts              ← Pino logger instance
```

---

## `apps/web/` — The React Frontend

```
apps/web/
├── package.json                   ← Frontend dependencies (react, react-router, zustand, etc.)
├── tsconfig.json                  ← TypeScript config for the browser environment
├── tsconfig.node.json             ← TypeScript config for Vite config file itself
├── vite.config.ts                 ← Vite build configuration (aliases, proxy, plugins)
├── tailwind.config.js             ← Tailwind config (custom colors, fonts, animations)
├── postcss.config.js              ← PostCSS config (Tailwind requires this)
├── index.html                     ← The ONE HTML file in the whole SPA
│
└── src/
    ├── main.tsx                   ← 🚀 Entry point: renders <App /> into #root div
    ├── App.tsx                    ← Root component: just renders <RouterProvider>
    ├── index.css                  ← Global CSS: Tailwind directives + custom component classes
    │
    ├── router/
    │   └── index.tsx              ← All routes defined. Includes RequireAuth wrapper.
    │
    ├── store/                     ← Zustand global state stores
    │   ├── authStore.ts           ← user, accessToken, login(), register(), logout()
    │   ├── soulStore.ts           ← souls[], activeSoul, fetchSouls(), createSoul()
    │   └── conversationStore.ts   ← messages[], startConversation(), addMessage()
    │
    ├── services/                  ← API and socket communication
    │   ├── api.ts                 ← Axios instance with auth interceptors + auto token refresh
    │   └── socket.ts              ← Socket.io client singleton (connect/disconnect)
    │
    ├── pages/                     ← Full page components (one per route)
    │   ├── Landing/
    │   │   └── LandingPage.tsx    ← Home page: hero, how-it-works, CTA
    │   │
    │   ├── Auth/
    │   │   ├── LoginPage.tsx      ← Email/password login form
    │   │   └── RegisterPage.tsx   ← Registration form (name, email, password)
    │   │
    │   ├── Dashboard/
    │   │   └── DashboardPage.tsx  ← Grid of soul cards + "Add Soul" button
    │   │
    │   ├── SoulCreate/            ← Multi-step wizard for creating a new soul
    │   │   ├── SoulCreatePage.tsx ← Parent: manages which step is active
    │   │   ├── Step1BasicInfo.tsx ← Form: name, relationship, dates, bio
    │   │   ├── Step2VoiceUpload.tsx ← Voice recording upload (or skip)
    │   │   ├── Step3MemoriesUpload.tsx ← Upload text, photos, emails, etc.
    │   │   └── Step4ConsentVerification.tsx ← 📝 Legal consent form (cannot skip)
    │   │
    │   ├── Conversation/
    │   │   └── ConversationPage.tsx ← Chat UI with AI disclosure banner
    │   │
    │   └── Wellbeing/
    │       └── WellbeingPage.tsx   ← Usage stats + grief resources + crisis line
    │
    ├── components/                ← Reusable UI components
    │   ├── layout/
    │   │   └── AppShell.tsx       ← App layout: sidebar + main content area
    │   └── soul/
    │       └── SoulCard.tsx       ← Card shown on dashboard for each soul
    │
    └── types/                     ← Re-exports from @echosoul/shared-types (future)
```

---

## Key Files Deep Dive

### `apps/api/src/index.ts` — The Entry Point
```typescript
// This file runs when you do `npm run dev` or `node dist/index.js`
// It does 3 things:
// 1. Connects to the database
// 2. Creates the Express app
// 3. Starts the HTTP server and attaches Socket.io
```

### `apps/api/src/db/prisma/schema.prisma` — The Database Blueprint
This is the most important file in the backend. **Every table in the database is defined here.** When you change this file and run `prisma migrate dev`, Prisma automatically creates the SQL migration and updates the database.

### `apps/api/src/middleware/auth.ts` — Auth Middleware
This middleware runs before every protected route. It reads the JWT from the `Authorization` header, verifies it, and attaches the user info to the request. If the token is missing or invalid, it returns a 401 error immediately.

### `apps/api/src/middleware/grievingSafety.ts` — Safety Middleware ⚠️
This is one of the most important safety features:
- Checks if the user has hit their daily session limit before starting a new conversation
- Has a `detectCrisis()` function that scans every message for distress keywords
- If crisis is detected, the Socket.io handler shows a resources modal before continuing

### `apps/web/src/services/api.ts` — The HTTP Client
This file configures Axios with two interceptors:
1. **Request interceptor**: Automatically adds `Authorization: Bearer <token>` to every request
2. **Response interceptor**: If any request returns 401, automatically calls `/auth/refresh` to get a new token, then retries the original request

### `apps/web/src/pages/SoulCreate/Step4ConsentVerification.tsx` — The Consent Form
This cannot be skipped. Users must:
1. Enter their name
2. Check 3 boxes confirming they have the right to use the data
3. All of this is saved to the database with their IP address

---

## What's NOT built yet (TODO)

The following services are scaffolded (folders exist) but not yet implemented. They are Week 3–10 work:

| File | What it will do |
|------|-----------------|
| `services/memory/memoryIngestion.service.ts` | Parse uploaded files → chunks → embeddings → Pinecone |
| `services/soul/personaBuilder.service.ts` | Build Claude system prompt from memory chunks |
| `services/conversation/promptBuilder.service.ts` | Assemble the full prompt for each conversation turn |
| `services/conversation/contextRetriever.service.ts` | Search Pinecone for relevant memories per message |
| `services/conversation/llm.service.ts` | Call Claude API with streaming |
| `services/voice/voiceClone.service.ts` | ElevenLabs voice clone API integration |
| `services/voice/tts.service.ts` | Text-to-speech with the cloned voice |
| `workers/voiceCloning.worker.ts` | Background job to process voice clones |
| `workers/memoryIngestion.worker.ts` | Background job to process memory uploads |

---

## File Naming Conventions

| Pattern | Example | Meaning |
|---------|---------|---------|
| `*.service.ts` | `auth.service.ts` | Business logic |
| `*.controller.ts` | `auth.controller.ts` | HTTP request handler |
| `*.routes.ts` | `auth.routes.ts` | URL routing |
| `*.middleware.ts` or single file | `auth.ts` | Express middleware |
| `*.worker.ts` | `voiceCloning.worker.ts` | Background job processor |
| `*Store.ts` | `authStore.ts` | Zustand state store |
| `*Page.tsx` | `LoginPage.tsx` | Full-page React component |
| `Step*.tsx` | `Step1BasicInfo.tsx` | Wizard step component |
| `*.config.ts` | `vite.config.ts` | Configuration file |
