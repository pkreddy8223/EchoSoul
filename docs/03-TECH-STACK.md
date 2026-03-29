# 03 — Tech Stack (Every Technology and Why We Chose It)

## What is a "Tech Stack"?

A tech stack is the complete list of technologies (languages, frameworks, databases, tools) used to build a product. Every technology was chosen deliberately. This document explains each one and **why** we chose it over alternatives.

---

## Frontend (What the user sees)

### React 18
**What it is:** A JavaScript library for building user interfaces. Made by Meta (Facebook).

**Why we chose it:**
- It's the most popular frontend library in the world. Tons of documentation, tutorials, and Stack Overflow answers.
- Component-based: you build small reusable pieces (a button, a message bubble) and combine them into pages
- Fast re-rendering: when data changes, only the parts of the page that need to update actually update
- React Native exists: we can reuse our knowledge to build the mobile app

**Alternative we considered:** Vue.js, Svelte
**Why we didn't use them:** Smaller ecosystems, harder to find libraries and developers

---

### TypeScript
**What it is:** JavaScript + type annotations. A superset of JavaScript that catches bugs before you run the code.

**Why we chose it:**
- Catches bugs at *compile time* instead of at *runtime*. If you pass a `string` where a `number` is expected, TypeScript shows you the error immediately.
- Makes large codebases much easier to navigate — your editor autocompletes based on what type each variable is
- Shared types between frontend and backend: we define `Soul` once in `shared-types`, and both the web app and API use the exact same type definition

**Example:**
```typescript
// Without TypeScript (JavaScript) - you only find this bug when a user hits it
const soul = { displayName: "Dad" }
console.log(soul.name.toUpperCase()) // 💥 runtime error: Cannot read property of undefined

// With TypeScript - you find this bug immediately in your editor
const soul: Soul = { displayName: "Dad" }
console.log(soul.name.toUpperCase()) // ❌ TypeScript error: Property 'name' does not exist on type 'Soul'
```

---

### Vite
**What it is:** A modern build tool for frontend apps. It bundles your code and serves it during development.

**Why we chose it:**
- **Incredibly fast** development server — starts in milliseconds, hot-reloads changes instantly
- Modern: uses native ES Modules, no webpack complexity
- Simple configuration

**Alternative:** Create React App (CRA)
**Why we didn't:** CRA is slow and outdated. Vite is what everyone uses now.

---

### Tailwind CSS
**What it is:** A "utility-first" CSS framework. Instead of writing CSS files, you add small CSS classes directly to your HTML elements.

**Why we chose it:**
```html
<!-- Traditional CSS approach -->
<div class="soul-card">...</div>
/* Then in a separate .css file: */
.soul-card {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
}

<!-- Tailwind approach — everything inline -->
<div class="bg-white rounded-xl p-6 shadow-sm">...</div>
```

- **No context switching** between HTML and CSS files
- **No naming things** (naming CSS classes is surprisingly hard)
- **No unused CSS** in production
- **Consistent spacing/colors** because you use a predefined scale

---

### Zustand
**What it is:** A tiny, simple state management library for React.

**Why we need state management:**
When you log in, your user info needs to be accessible from any page (Dashboard, Conversation, Settings). Passing it as props through every component would be madness. State management stores it in one place that any component can access.

**Why we chose Zustand over alternatives:**
- Much simpler than Redux (which requires actions, reducers, dispatch, stores...)
- Not as limited as React's built-in `useContext`
- 1KB in size — won't bloat the bundle

**Our stores:**
- `authStore` — logged-in user info and access token
- `soulStore` — list of souls, currently selected soul
- `conversationStore` — active conversation, messages, connection state

---

### Axios
**What it is:** A library for making HTTP requests from JavaScript/TypeScript.

**Why not the built-in `fetch`?**
Axios automatically:
- Parses JSON responses
- Handles request/response interceptors (we use this to automatically attach JWT tokens to every request)
- Handles auth token refresh when a request returns 401

---

### React Router v6
**What it is:** Handles navigation in our Single Page Application (SPA).

In a traditional website, every URL loads a new HTML page from the server. In an SPA (like ours), there's only ONE HTML page. React Router intercepts URL changes and renders different components.

```
User visits /app         → renders DashboardPage
User visits /login       → renders LoginPage
User visits /app/souls/123/conversation → renders ConversationPage
```

---

### Socket.io Client
**What it is:** The browser-side library for WebSocket connections.

Used for real-time features: live chat messages, typing indicators, voice streaming, safety check-in prompts.

---

## Backend

### Node.js
**What it is:** JavaScript runtime that runs on the server (not in the browser). Built on Chrome's V8 engine.

**Why we chose it:**
- Same language as the frontend (TypeScript) → developers can work on both
- Excellent for I/O-heavy applications (waiting for database queries, calling external APIs) — which is exactly what we do
- Massive npm ecosystem

**Alternative:** Python (Django/FastAPI), Go, Java
**Why we didn't:** We'd need developers who know a different language; Node.js is faster to develop with for this use case

---

### Express.js
**What it is:** A minimal web framework for Node.js. It handles routing (which function runs when someone visits `/api/v1/souls`).

**Why Express:**
- The most used Node.js framework — huge community
- Minimal and flexible — we add only what we need
- Middleware pattern makes adding auth, logging, rate limiting clean and composable

---

### Prisma ORM
**What it is:** An ORM (Object-Relational Mapper) that lets us interact with the database using TypeScript instead of raw SQL.

**Without Prisma (raw SQL):**
```typescript
const result = await db.query(
  'SELECT * FROM souls WHERE owner_user_id = $1 AND deleted_at IS NULL',
  [userId]
)
```

**With Prisma:**
```typescript
const souls = await prisma.soul.findMany({
  where: { ownerUserId: userId, deletedAt: null }
})
// Fully typed! souls is Soul[] with all fields typed
```

**Why Prisma:**
- The schema is defined in one file (`schema.prisma`) and Prisma generates the types
- Automatic migrations — change the schema, run `prisma migrate dev`, done
- Fully type-safe queries — no typos in column names

---

### Zod
**What it is:** A schema validation library for TypeScript.

**What it solves:** When a user sends data to our API (e.g., a registration form), we need to validate it. Zod lets us define what valid data looks like and automatically validate + parse it.

```typescript
const registerSchema = z.object({
  email: z.string().email(),           // must be valid email format
  password: z.string().min(8),         // at least 8 characters
  fullName: z.string().min(1).max(100) // 1–100 characters
})

// If the data doesn't match, Zod throws a descriptive error
// If it does match, we get back a fully-typed object
const validData = registerSchema.parse(req.body)
```

---

### Socket.io (Server)
**What it is:** The server-side library for WebSocket connections.

Socket.io wraps the raw WebSocket protocol and adds:
- Automatic reconnection
- Room support (put multiple sockets in one "room" — useful for conversations)
- Fallback to HTTP polling if WebSocket isn't available
- Event-based API (easier than raw WebSocket)

---

### BullMQ
**What it is:** A job queue system powered by Redis.

**What problem it solves:**
Some operations take minutes, not milliseconds. We can't make the user wait 2 minutes for an HTTP response. Instead, we:
1. Receive the request
2. Add a "job" to the queue
3. Return immediately: "We're processing this!"
4. A background worker picks up the job and does the actual work
5. When done, the user gets a notification (WebSocket event or email)

**Our queues:**
- `voiceCloning` — process ElevenLabs voice clone request
- `memoryIngestion` — parse uploaded files, chunk them, create embeddings

---

### JWT (JSON Web Tokens)
**What it is:** A way to securely authenticate users without storing session data on the server.

**How it works:**
1. User logs in with email + password
2. Server verifies the password, then creates a JWT: `{ userId: "123", email: "user@example.com" }` signed with a secret
3. Server sends the JWT to the browser
4. Browser stores it and sends it with every request: `Authorization: Bearer <token>`
5. Server verifies the signature → knows who the user is without a database lookup

**Two types of tokens we use:**
- **Access Token**: Short-lived (15 minutes). Used in every request.
- **Refresh Token**: Long-lived (7 days). Stored in an HTTP-only cookie. Used ONLY to get a new access token when the current one expires.

Why two? Security: if someone steals your access token, it only works for 15 minutes.

---

### Pino
**What it is:** A fast logging library for Node.js.

Instead of `console.log("User logged in")`, we log structured JSON:
```json
{ "level": "info", "msg": "User logged in", "userId": "abc123", "time": 1722000000 }
```

Structured logs can be searched, filtered, and sent to monitoring tools.

---

## Databases

### PostgreSQL
**What it is:** An open-source relational database. The most advanced open-source database in the world.

**Why PostgreSQL:**
- ACID compliant (data is never lost or corrupted even if the server crashes)
- Supports complex queries with joins
- Has a `pgvector` extension for vector search (alternative to Pinecone)
- Battle-tested for 30+ years
- Free and open source

**What we store in it:** Everything structured — users, souls, memories, conversations, messages, consent records, wellbeing data.

---

### Pinecone (Vector Database)
**What it is:** A cloud database specifically designed to store and search "vectors" (arrays of numbers that represent semantic meaning).

**Why we need it:**
When the AI needs to find relevant memories, it doesn't search for keyword matches. It searches for *meaning*. "I miss you" and "thinking about you" mean similar things even though the words are different.

We convert memories to vectors (1536-dimensional arrays of numbers) using OpenAI's embedding model. Pinecone lets us find the memories that are "closest" in meaning to the user's message.

**Alternative:** pgvector (PostgreSQL extension) — simpler, no extra service, fine for small scale.

---

### Redis
**What it is:** An in-memory data store. Extremely fast because everything is in RAM, not on disk.

**What we use it for:**
1. **BullMQ job queues** — Redis is BullMQ's storage backend
2. **Rate limiting** — store request counts per user/IP
3. **Session data** — fast access to temporary data
4. **Caching** — store frequently accessed data to avoid database queries

---

### AWS S3 (MinIO locally)
**What it is:** Object storage for files. S3 is Amazon's service; MinIO is an open-source S3-compatible server we run locally for development.

**What we store:** Voice recordings, photos, exported messages, documents, and the audio files generated by the TTS (text-to-speech) system.

**How uploads work (presigned URLs):**
1. Browser asks our server: "I want to upload a file"
2. Server generates a pre-signed URL (a temporary, one-time upload link directly to S3)
3. Browser uploads the file directly to S3 — **our server never touches the file bytes**
4. Browser tells our server "upload complete"
5. Server triggers the processing job

This is more secure and much faster than routing files through our server.

---

## External AI Services

### Anthropic Claude API
**What it is:** An API that gives access to Anthropic's Claude language models.

**Which model:** `claude-sonnet-4-6` (current version as of 2026)

**What we use it for:** The actual AI conversation. When a user sends a message, we:
1. Build a big prompt (system prompt + memories + conversation history)
2. Send it to Claude
3. Stream the response back to the user

**Why Claude over GPT-4:**
- Better at following complex persona instructions without breaking character
- More consistent behavior with long system prompts
- Better safety/refusal behavior for sensitive topics

---

### ElevenLabs
**What it is:** The best voice cloning API available. Can clone a person's voice from as little as 1 minute of audio.

**What we use it for:**
1. **Voice Cloning:** We send audio files → ElevenLabs returns a `voice_id`
2. **Text-to-Speech (TTS):** We send text + `voice_id` → ElevenLabs returns audio in that voice
3. **Streaming TTS:** We can start receiving audio while ElevenLabs is still generating it (low latency)

---

### OpenAI Whisper (STT)
**What it is:** The best speech-to-text model. Converts audio to text.

**What we use it for:**
1. Transcribing uploaded voice recordings (so the AI can "read" them as text memories)
2. Converting user's voice input in real-time conversations to text

---

### OpenAI Embeddings (`text-embedding-3-small`)
**What it is:** Converts text to a vector (an array of 1536 numbers).

**What we use it for:**
Every memory chunk is converted to a vector and stored in Pinecone. When the user sends a message, we also embed it and find the most similar memory vectors. This is the foundation of the RAG (Retrieval-Augmented Generation) system.

---

## DevOps and Tooling

### pnpm
**What it is:** A fast, efficient Node.js package manager (alternative to `npm` or `yarn`).

**Why pnpm:** It uses hard links to avoid duplicating packages across workspaces. In a monorepo with 3 apps, `pnpm` means each shared package is stored once on disk, not 3 times.

---

### Turborepo
**What it is:** A build system for JavaScript monorepos.

**What it does:**
- Runs tasks (build, test, lint) in the right order (frontend must build after shared-types)
- Caches task results — if you run `turbo build` and nothing changed, it skips re-building
- Runs independent tasks in parallel

---

### Docker Compose
**What it is:** A tool for running multiple Docker containers together locally.

Our `docker-compose.yml` starts:
- PostgreSQL (database)
- Redis (cache + queues)
- MinIO (local S3)

So any developer can run `docker-compose up -d` and have the full local infrastructure in seconds, without installing PostgreSQL or Redis on their machine.

---

## Summary Table

| Category | Technology | Why |
|----------|-----------|-----|
| Frontend framework | React 18 | Most popular, component-based |
| Language | TypeScript | Type safety, shared types |
| Build tool | Vite | Fast, modern |
| CSS | Tailwind CSS | Utility-first, no unused CSS |
| State management | Zustand | Simple, tiny |
| HTTP client | Axios | Interceptors, JSON parsing |
| Routing | React Router v6 | SPA navigation |
| Backend runtime | Node.js | Same language as frontend |
| Web framework | Express.js | Minimal, flexible |
| ORM | Prisma | Type-safe, auto migrations |
| Validation | Zod | Runtime type safety |
| Real-time | Socket.io | WebSocket with fallbacks |
| Job queues | BullMQ | Async background processing |
| Auth | JWT (access + refresh) | Stateless, secure |
| Logging | Pino | Structured, fast |
| Main database | PostgreSQL | ACID, powerful |
| Vector database | Pinecone | Similarity search |
| Cache/Queue backend | Redis | In-memory, fast |
| File storage | AWS S3 / MinIO | Scalable, direct uploads |
| AI conversations | Anthropic Claude | Persona consistency |
| Voice cloning | ElevenLabs | Best quality API |
| Speech-to-text | OpenAI Whisper | Best accuracy |
| Embeddings | OpenAI text-embedding-3-small | Cost-effective |
| Package manager | pnpm | Fast, efficient monorepo |
| Build orchestration | Turborepo | Monorepo caching |
| Local infrastructure | Docker Compose | One-command setup |
