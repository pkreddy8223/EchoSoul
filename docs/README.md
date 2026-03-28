# EchoSoul — Project Documentation

> A complete guide to understanding, building, and extending EchoSoul.
> Written so that anyone — including a 20-year-old CS student — can fully understand every part.

---

## Table of Contents

| # | Document | What it covers |
|---|----------|---------------|
| 1 | [README.md](./README.md) | You are here — overview and index |
| 2 | [01-IDEA-AND-VISION.md](./01-IDEA-AND-VISION.md) | What EchoSoul is, why it exists, the full idea |
| 3 | [02-ARCHITECTURE.md](./02-ARCHITECTURE.md) | How all the pieces connect (system design) |
| 4 | [03-TECH-STACK.md](./03-TECH-STACK.md) | Every technology used and WHY we chose it |
| 5 | [04-PROJECT-STRUCTURE.md](./04-PROJECT-STRUCTURE.md) | Every folder and file explained |
| 6 | [05-DATABASE.md](./05-DATABASE.md) | Database schema — every table and column |
| 7 | [06-BACKEND-API.md](./06-BACKEND-API.md) | Every API endpoint, what it does, request/response |
| 8 | [07-WEBSOCKET.md](./07-WEBSOCKET.md) | Real-time communication (Socket.io) explained |
| 9 | [08-FRONTEND.md](./08-FRONTEND.md) | React web app — pages, components, state management |
| 10 | [09-AI-AND-VOICE.md](./09-AI-AND-VOICE.md) | How the AI persona and voice cloning work |
| 11 | [10-SAFETY-AND-ETHICS.md](./10-SAFETY-AND-ETHICS.md) | Emotional safety features and ethical design |
| 12 | [11-SETUP-AND-RUNNING.md](./11-SETUP-AND-RUNNING.md) | How to run the project locally (step by step) |
| 13 | [12-FEATURE-ROADMAP.md](./12-FEATURE-ROADMAP.md) | MVP → V2 → V3 feature plan |
| 14 | [13-GLOSSARY.md](./13-GLOSSARY.md) | Definitions of every term used in this project |

---

## What is EchoSoul in one sentence?

**EchoSoul lets you have text and voice conversations with an AI that speaks, thinks, and responds like a deceased loved one — built from their real messages, voice recordings, and memories.**

---

## Quick Project Stats

| Item | Value |
|------|-------|
| Type | Web Application + Mobile App |
| Frontend | React + TypeScript + Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL (via Prisma ORM) |
| AI | Anthropic Claude API |
| Voice | ElevenLabs Voice Cloning |
| Real-time | Socket.io (WebSocket) |
| Storage | AWS S3 / MinIO (local) |
| Monorepo tool | pnpm workspaces + Turborepo |

---

## How to start reading

If you're new to the project, read the docs **in order**:
1. Start with [01-IDEA-AND-VISION.md](./01-IDEA-AND-VISION.md) to understand *what* we're building
2. Then [02-ARCHITECTURE.md](./02-ARCHITECTURE.md) to understand *how* it works at a high level
3. Then [11-SETUP-AND-RUNNING.md](./11-SETUP-AND-RUNNING.md) to actually run it
4. Then read the rest in any order depending on what you're working on

---

*Last updated: March 2026*
