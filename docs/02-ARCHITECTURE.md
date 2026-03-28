# 02 — System Architecture

## What is "Architecture"?

Architecture means: **how all the different parts of the system connect and talk to each other**. Think of it like a blueprint for a building — before you build the rooms, you need to know how they fit together.

---

## The Big Picture (Simple Version)

```
[Your Browser / Phone]
        ↕  sends requests over the internet (HTTP / WebSocket)
[Our Server]
        ↕  reads/writes data
[Database + File Storage]
        ↕  calls external AI services
[ElevenLabs, Anthropic Claude, OpenAI]
```

---

## The Full Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                            │
│                                                                 │
│   ┌─────────────────────┐     ┌─────────────────────────────┐   │
│   │   Web App           │     │   Mobile App                │   │
│   │   React + Vite      │     │   React Native + Expo       │   │
│   │   (runs in browser) │     │   (runs on iOS/Android)     │   │
│   └──────────┬──────────┘     └──────────────┬──────────────┘   │
└──────────────┼───────────────────────────────┼──────────────────┘
               │                               │
               └──────────── HTTPS / WSS ──────┘
                                  │
                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                       API GATEWAY (Nginx)                       │
│   - Routes traffic                                              │
│   - Rate limiting (blocks too many requests from one IP)        │
│   - SSL termination (handles HTTPS)                             │
│   - CORS (allows browser to talk to our server)                 │
└───────────────────┬───────────────────┬─────────────────────────┘
                    │                   │
              HTTP REST           WebSocket (WSS)
                    │                   │
          ┌─────────▼─────────┐ ┌───────▼───────────┐
          │   REST API        │ │   Socket.io        │
          │   (Express.js)    │ │   Real-time Server │
          │                   │ │                    │
          │ - Auth endpoints  │ │ - Live chat        │
          │ - Soul CRUD       │ │ - Voice streaming  │
          │ - File uploads    │ │ - Typing indicator │
          │ - Conversations   │ │ - Safety prompts   │
          └─────────┬─────────┘ └───────┬────────────┘
                    │                   │
                    └─────────┬─────────┘
                              │
              ┌───────────────▼──────────────────┐
              │          SERVICES LAYER           │
              │                                  │
              │  AuthService   SoulService        │
              │  MemoryService VoiceService       │
              │  ConversationService              │
              │  WellbeingService                │
              └───────────┬──────────────────────┘
                          │
        ┌─────────────────┼──────────────────────┐
        │                 │                      │
        ▼                 ▼                      ▼
  ┌──────────┐    ┌───────────────┐    ┌─────────────────┐
  │PostgreSQL│    │  Pinecone     │    │   AWS S3        │
  │(main DB) │    │  (Vector DB)  │    │  (file storage) │
  │          │    │  stores AI    │    │  stores audio,  │
  │all user  │    │  memories for │    │  photos, docs   │
  │data,     │    │  fast search  │    │                 │
  │messages, │    └───────────────┘    └─────────────────┘
  │etc.      │
  └──────────┘
        │
  ┌─────▼──────┐
  │   Redis    │
  │  (cache +  │
  │   queues)  │
  └─────┬──────┘
        │
  ┌─────▼─────────────────────────────────────┐
  │           BACKGROUND JOB WORKERS          │
  │  (BullMQ processes tasks asynchronously)  │
  │                                           │
  │  voiceCloning.worker.ts                   │
  │  memoryIngestion.worker.ts                │
  └─────┬─────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────┐
│            EXTERNAL AI SERVICES             │
│                                             │
│  ┌────────────────┐  ┌───────────────────┐  │
│  │ Anthropic      │  │  ElevenLabs       │  │
│  │ Claude API     │  │  Voice API        │  │
│  │                │  │                  │  │
│  │ Powers the AI  │  │ Clones voices +  │  │
│  │ conversation   │  │ Text-to-Speech   │  │
│  └────────────────┘  └───────────────────┘  │
│                                             │
│  ┌────────────────┐                         │
│  │ OpenAI API     │                         │
│  │                │                         │
│  │ Whisper (STT)  │                         │
│  │ Embeddings     │                         │
│  └────────────────┘                         │
└─────────────────────────────────────────────┘
```

---

## What Each Layer Does

### 1. Client Layer (What users see)

The **Web App** runs entirely in the user's browser. It's built with React (a JavaScript library for building UIs). It talks to our server via HTTP requests.

The **Mobile App** runs on phones (iOS/Android). Built with React Native, which lets us write one codebase and compile it to both iOS and Android.

### 2. API Gateway (Nginx)

Think of Nginx as the **front door security guard**. Every request comes through it first. It:
- Checks if the request is valid
- Limits how many requests one person can make (rate limiting)
- Forwards requests to the right server
- Handles SSL (the "S" in HTTPS — encrypted connections)

### 3. REST API (Express.js)

This is the main server. It handles all the normal HTTP requests like:
- "Sign me in" → checks credentials, returns a token
- "Create a soul for my dad" → saves it to the database
- "Upload this voice recording" → generates a secure upload URL

### 4. WebSocket Server (Socket.io)

**HTTP is one-way**: Client asks → server responds. Done.

**WebSocket is two-way**: Client and server can send messages to each other at any time, like a phone call that stays open.

We need WebSocket for:
- Real-time chat (messages appear instantly)
- Voice conversations (streaming audio back and forth)
- Typing indicators ("soul is thinking...")
- Live safety alerts

### 5. Services Layer

These are the actual business logic functions. Each service handles one area:

| Service | What it does |
|---------|-------------|
| AuthService | Login, register, JWT tokens |
| SoulService | Create/manage soul profiles |
| MemoryService | Handle uploaded files |
| VoiceService | Voice cloning with ElevenLabs |
| ConversationService | Manage chat sessions |
| WellbeingService | Safety limits and grief resources |

### 6. Data Layer

| Storage | What's in it |
|---------|-------------|
| **PostgreSQL** | All relational data: users, souls, messages, consent records, etc. |
| **Pinecone** | Vector database — stores memories as mathematical vectors for AI similarity search |
| **AWS S3** | Binary files: audio recordings, photos, documents |
| **Redis** | Fast temporary data: session tokens, job queues, rate limit counters |

### 7. Background Workers (BullMQ)

Some tasks take too long to do in a normal HTTP request (which must finish in a few seconds). These run in the background:

- **Voice Cloning**: Sending audio to ElevenLabs takes minutes
- **Memory Ingestion**: Reading, chunking, and embedding uploaded files
- **Persona Building**: Building the Claude system prompt from all memories

BullMQ is a job queue — think of it like a to-do list that workers pick up jobs from.

### 8. External AI Services

We don't build AI from scratch. We use APIs from:

| Service | We use it for | Cost model |
|---------|--------------|------------|
| **Anthropic Claude** | The actual AI conversation engine | Per token |
| **ElevenLabs** | Voice cloning + Text-to-Speech | Per character |
| **OpenAI Whisper** | Speech-to-Text (audio → text) | Per minute |
| **OpenAI Embeddings** | Converting text to vectors | Per token |

---

## Why This Architecture?

### Why not one simple server that does everything?

We *could* put everything in one file. But as the app grows:
- Voice cloning might take 5 minutes → user would wait forever
- One crashed service would take down everything
- Hard to scale — you can't add more "conversation power" without adding more "database power"

### Why PostgreSQL + Pinecone (two databases)?

PostgreSQL is excellent for structured data with clear relationships (user has many souls, soul has many conversations).

But "find the 5 memories most similar to this question" is NOT what SQL is good at. That requires a **vector database** (Pinecone), which stores memories as arrays of numbers (vectors) and can find similar ones in milliseconds.

### Why WebSocket for conversations?

Because typing "Hello dad" and waiting 3 seconds for a page refresh is a terrible experience. WebSocket keeps the connection open so the AI response appears word by word as it's generated — just like ChatGPT does.

---

## Data Flow: A User Sends a Message

Here's what happens, step by step, when a user types "I miss you" to their soul:

```
1. User types "I miss you" → presses Enter in browser

2. Browser sends WebSocket event:
   { event: "conversation:message", text: "I miss you" }

3. Socket.io server receives it

4. Safety check: is "I miss you" a crisis phrase? No → continue

5. Save user's message to PostgreSQL:
   messages table: { role: "user", text: "I miss you" }

6. Emit "conversation:typing" back to browser → shows "..."

7. Call contextRetriever service:
   - Embed "I miss you" into a vector using OpenAI
   - Search Pinecone for the 5 most similar memory chunks
   - Returns: ["a text where they said they loved you", "a letter about missing each other"]

8. Build the prompt for Claude:
   System: "You are [Name]. These are your memories: [retrieved chunks]. Never deny being AI."
   User: "I miss you"

9. Call Anthropic Claude API (streaming):
   Streams back: "I miss you too, sweetheart. Remember when we..."

10. As Claude streams tokens:
    - Server emits each chunk to browser via WebSocket
    - Browser appends text to the message bubble in real-time

11. When full response is ready:
    - Save soul's message to PostgreSQL
    - Call ElevenLabs TTS API with the response text
    - ElevenLabs returns audio
    - Server sends audio to browser
    - Browser plays audio in the person's cloned voice

12. Wellbeing check: has user been in this session > 20 min?
    If yes → send "wellbeing:check_in" event to browser → popup appears
```

This entire process takes about 1–2 seconds from when the user presses Enter.

---

## Monorepo Structure

All the code lives in one repository (a "monorepo"). This is managed using **pnpm workspaces**.

```
EchoSoul/          ← root of the project
├── apps/
│   ├── web/       ← React web app
│   ├── api/       ← Node.js backend
│   └── mobile/    ← React Native app (coming in V2)
└── packages/
    └── shared-types/  ← TypeScript types shared between all apps
```

**Why a monorepo?**
- The web app and backend share the same TypeScript types (no duplication)
- One `git clone` gets everything
- Consistent versioning across the project
- One place to run all tests
