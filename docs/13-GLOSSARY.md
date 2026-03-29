# 13 — Glossary

Every technical term and project-specific term used in EchoSoul, explained simply.

---

## A

**Access Token**
A short-lived JWT (15 minutes) that proves a user is logged in. Sent with every API request in the `Authorization` header. When it expires, the refresh token is used to get a new one automatically.

**API (Application Programming Interface)**
A way for two pieces of software to talk to each other. In EchoSoul, the frontend (React) talks to the backend (Node.js) via an API. The frontend calls an API endpoint (a URL) and the backend responds with data.

**Attestation**
A formal declaration or statement. In EchoSoul, consent attestation means the user formally states "I have the right to use this data" — and we store their name, IP address, and timestamp as evidence.

**Axios**
A JavaScript library for making HTTP requests. Used in the frontend to call the backend API.

---

## B

**Background Job**
A task that runs outside of the normal HTTP request/response cycle. In EchoSoul, voice cloning and memory processing are background jobs because they take too long for a normal web request. BullMQ manages these jobs.

**Bcrypt**
A password hashing algorithm. When a user registers, we never store their password — we store a bcrypt hash of it. When they log in, we hash what they type and compare it to the stored hash.

**BullMQ**
A job queue library for Node.js. It uses Redis to store a list of jobs that need to be processed. Workers pick up jobs from the queue and execute them.

**Bundle**
The single JavaScript file (or a few files) that Vite produces when building the frontend. The browser downloads this file and runs the entire React app from it.

---

## C

**Chunk / Chunking**
Breaking a large piece of text into smaller pieces. In EchoSoul, a WhatsApp export with thousands of messages is "chunked" into pieces of ~500 words each, so they can be embedded and stored individually.

**CORS (Cross-Origin Resource Sharing)**
A browser security feature. Browsers block requests to a different domain unless the server explicitly allows it. We configure CORS in the backend to allow requests from `http://localhost:5173` (the frontend).

**Cookie (HTTP-Only)**
Data stored in the browser that is automatically sent with every request to the same domain. HTTP-Only means JavaScript can't access it — only the browser. We store the refresh token this way for security.

---

## D

**Disclosure Banner**
The amber banner shown at the top of every conversation: "This is an AI simulation — not a real person." It's always visible and cannot be dismissed.

**Docker / Docker Compose**
Docker lets you run applications in isolated containers. Docker Compose orchestrates multiple containers together. We use it to run PostgreSQL, Redis, and MinIO locally without installing them directly.

---

## E

**Embedding**
Converting text into a vector (an array of numbers). The embedding represents the *meaning* of the text mathematically. Similar sentences have similar embeddings even if they use different words.

**ElevenLabs**
The external service we use for voice cloning and text-to-speech. They clone voices from audio samples and can synthesize speech in the cloned voice.

**Enum**
A type with a fixed set of allowed values. Example: `SoulStatus` can only be `building`, `processing`, `ready`, or `archived`. Using enums prevents typos and invalid values.

**Endpoint**
A specific URL that the API exposes. For example, `POST /api/v1/auth/login` is an endpoint for logging in.

**Express.js**
A Node.js framework for building web APIs. It handles routing (which function runs for which URL) and provides middleware support.

---

## F

**Foreign Key**
A column in a database table that references the primary key of another table. In EchoSoul, `souls.ownerUserId` is a foreign key referencing `users.id`. It means "this soul belongs to this user."

---

## G

**GDPR (General Data Protection Regulation)**
European Union law that gives people the right to control their personal data, including the right to have it deleted. EchoSoul's deletion pipeline was designed with GDPR compliance in mind.

---

## H

**HTTP (HyperText Transfer Protocol)**
The protocol used to send data over the internet. When your browser requests a webpage, it uses HTTP. HTTPS is the encrypted version.

**HTTP Status Code**
A number in every HTTP response that indicates what happened. Common ones: 200 (success), 201 (created), 400 (bad request), 401 (unauthorized), 404 (not found), 500 (server error).

---

## I

**Ingestion**
The process of reading uploaded data, extracting text, chunking it, and embedding it into vectors for storage. After ingestion, the memory is searchable by the AI.

---

## J

**JSON (JavaScript Object Notation)**
A text format for representing data. `{"name": "Dad", "age": 68}`. This is how the frontend and backend exchange data.

**JWT (JSON Web Token)**
A compact, URL-safe token that proves identity. It contains a payload (e.g., user ID and email) and a cryptographic signature. Anyone with the secret can verify it's authentic.

---

## L

**LLM (Large Language Model)**
An AI model trained on vast amounts of text that can generate human-like text. Claude and GPT-4 are LLMs. EchoSoul uses Claude as its LLM for conversations.

---

## M

**Middleware**
A function that runs between receiving an HTTP request and sending a response. In EchoSoul, middleware handles authentication (checking JWT), rate limiting, and safety checks.

**MinIO**
An open-source, S3-compatible object storage server. We run it locally with Docker so developers can test file uploads without needing an AWS account.

**Monorepo**
A single git repository that contains multiple projects. EchoSoul has a monorepo with `apps/api`, `apps/web`, `apps/mobile`, and `packages/shared-types` all in one repository.

---

## N

**Node.js**
A JavaScript runtime that runs on the server (not in the browser). Built on Chrome's V8 engine. Our backend is built with Node.js.

---

## O

**ORM (Object-Relational Mapper)**
A library that lets you interact with a database using your programming language's objects, instead of writing raw SQL. Prisma is our ORM.

---

## P

**Persona**
The AI's simulated personality for a specific soul. Built from analyzing uploaded memories, it captures communication style, common phrases, values, and topics.

**Pinecone**
A cloud vector database. It stores embeddings and allows fast similarity search ("find the 5 vectors most similar to this one").

**pnpm**
A fast, efficient Node.js package manager. Like `npm` but smarter about saving disk space in monorepos.

**PostgreSQL**
An open-source relational database. We store all structured data here: users, souls, memories, conversations, messages, consent records.

**Presigned URL**
A temporary, one-time URL that gives direct access to an S3 file, without going through our server. We generate them for uploads (client uploads directly to S3) and downloads.

**Prisma**
An ORM for Node.js + TypeScript. You define your database schema in `schema.prisma`, and Prisma generates type-safe database queries and handles migrations.

**Prompt / System Prompt**
The instruction given to an LLM that defines its behavior. The system prompt in EchoSoul tells Claude who the soul is, what their memories are, and what safety rules it must follow.

---

## R

**RAG (Retrieval-Augmented Generation)**
A technique where an AI's responses are augmented with information retrieved from a database. In EchoSoul: user message → embed → search Pinecone → retrieve relevant memories → inject into Claude's context → generate response.

**Rate Limiting**
Limiting how many requests one user/IP can make in a time period. Prevents abuse. Our auth endpoints allow 10 requests per 15 minutes.

**React**
A JavaScript library for building user interfaces. You write components (small reusable UI pieces) and React handles updating the DOM when data changes.

**React Native**
A framework for building mobile apps (iOS/Android) using React. Lets you write one codebase that compiles to both platforms.

**Redis**
An in-memory data store. Extremely fast because data lives in RAM. We use it for BullMQ job queues and rate limiting counters.

**Refresh Token**
A long-lived token (7 days) stored in an HTTP-only cookie. Used only to get a new access token when the current one expires. Much more secure than making the access token long-lived.

**REST API**
A design pattern for APIs. Resources (users, souls, etc.) are represented as URLs, and standard HTTP methods (GET, POST, PATCH, DELETE) are used to interact with them.

---

## S

**S3 (Simple Storage Service)**
Amazon's cloud file storage. We store all uploaded files (voice recordings, photos, documents) and generated audio in S3.

**Salt (Bcrypt)**
A random string added to a password before hashing. Prevents two users with the same password from having the same hash. Bcrypt handles salting automatically.

**Socket.io**
A library for WebSocket connections. Used for real-time communication: chat messages appear instantly without refreshing, typing indicators, etc.

**Soft Delete**
Marking a record as deleted (by setting `deletedAt`) without actually removing it from the database. The data can be recovered. The actual permanent deletion happens as a background job.

**SPA (Single Page Application)**
A web app where the browser loads one HTML file and all page navigation happens via JavaScript. No full page reloads. React + React Router makes this possible.

**Streaming**
Sending data piece by piece instead of all at once. Claude streams its response token-by-token (word by word). This lets the UI show responses as they're generated, not after they're fully done.

---

## T

**Tailwind CSS**
A utility-first CSS framework. Instead of writing `.my-button { background: blue; }`, you write `<button class="bg-blue-600">`.

**Token**
Two meanings in this project:
1. JWT token — for authentication
2. LLM token — a unit of text (~4 characters). Claude has a maximum context window measured in tokens.

**Turborepo**
A build system for JavaScript monorepos. Caches build results and runs tasks in parallel.

**TypeScript**
JavaScript with type annotations. Catches bugs at compile time. We use it throughout the entire project.

---

## U

**UUID (Universally Unique Identifier)**
A random 128-bit identifier. Looks like `a3f8c2d1-4b5e-6c7d-8e9f-0a1b2c3d4e5f`. We use UUIDs as primary keys instead of 1, 2, 3... because they can be generated anywhere without coordination, and they're not guessable.

---

## V

**Vector**
An array of numbers that represents the "meaning" of a piece of text. Used for semantic similarity search. Created by an embedding model (OpenAI's `text-embedding-3-small`).

**Vite**
A modern frontend build tool. Extremely fast development server with hot module replacement (changes appear in the browser instantly without page reload).

---

## W

**WebSocket**
A communication protocol that keeps a connection open between browser and server. Unlike HTTP (one request → one response), WebSocket allows both sides to send messages at any time.

**Wellbeing**
In EchoSoul: features designed to protect users' mental health. Includes session limits, crisis detection, check-in prompts, and grief resources.

**Whisper**
OpenAI's speech-to-text model. Converts audio to text. Used to transcribe uploaded voice recordings and (in V2) real-time voice input.

**Worker**
A background process that picks up jobs from a BullMQ queue and executes them. Runs separately from the main API server.

---

## Z

**Zod**
A TypeScript-first schema validation library. Used to validate request bodies (e.g., "is this a valid email? is the password at least 8 characters?") and environment variables.

**Zustand**
A small, simple state management library for React. Used to store global state (logged-in user, souls list, conversation messages) that any component can access.
