# 05 — Database Schema

## Overview

EchoSoul uses **PostgreSQL** as its primary database, managed through **Prisma ORM**. The schema is defined in one file: `apps/api/src/db/prisma/schema.prisma`.

This document explains every table, every column, every relationship, and **why** each field exists.

---

## What is Prisma?

Prisma is an ORM (Object Relational Mapper). You define your database schema in a `.prisma` file using Prisma's schema language, then:

```bash
prisma migrate dev   # Creates the SQL migration + updates the database
prisma generate      # Generates TypeScript client code from the schema
```

After `generate`, you get full TypeScript autocompletion for every query:
```typescript
// Fully typed — TypeScript knows every field of every model
const soul = await prisma.soul.findFirst({ where: { id: "abc" } })
// soul.displayName ✅   soul.typoField ❌ (TypeScript error)
```

---

## Entity Relationship Diagram (ERD)

```
users ──────────────── souls (one user has many souls)
  │                       │
  ├── refresh_tokens       ├── memory_items ──── memory_chunks
  │                       │
  ├── conversations ───── │ (souls have conversations)
  │       │               │
  │   messages            ├── consent_records
  │                       │
  └── user_wellbeing      └── conversations
                              (through conversation.soulId)

grief_resources (standalone lookup table)
```

---

## Tables

---

### `users`
The main user account table. One row = one registered user.

```prisma
model User {
  id                   String           @id @default(uuid())
  email                String           @unique
  passwordHash         String
  fullName             String?
  avatarUrl            String?
  timezone             String?
  subscriptionTier     SubscriptionTier @default(free)
  isEmailVerified      Boolean          @default(false)
  emailVerifyToken     String?
  passwordResetToken   String?
  passwordResetExpires DateTime?
  griefSupportOptedIn  Boolean          @default(false)
  createdAt            DateTime         @default(now())
  updatedAt            DateTime         @updatedAt
  deletedAt            DateTime?        // null = active, date = soft deleted
}
```

| Column | Type | Purpose |
|--------|------|---------|
| `id` | UUID | Unique identifier. We use UUIDs (not 1, 2, 3...) for security — you can't guess another user's ID |
| `email` | String (unique) | Login identifier |
| `passwordHash` | String | Bcrypt hash of the password. **Never store plain text passwords!** |
| `fullName` | String? | Optional. The `?` means it can be null. |
| `avatarUrl` | String? | URL to their profile picture |
| `timezone` | String? | For displaying times correctly (e.g., "America/New_York") |
| `subscriptionTier` | Enum | `free`, `basic`, or `premium` — controls feature access |
| `isEmailVerified` | Boolean | False until they click the verification link in their email |
| `emailVerifyToken` | String? | Random token emailed to them for verification |
| `passwordResetToken` | String? | Random token for "Forgot Password" flow |
| `passwordResetExpires` | DateTime? | When the reset token expires (usually 1 hour) |
| `griefSupportOptedIn` | Boolean | Did they opt into weekly grief support emails? |
| `createdAt` | DateTime | Automatically set when account is created |
| `updatedAt` | DateTime | Automatically updated on every change |
| `deletedAt` | DateTime? | **Soft delete**: instead of deleting the row, we set this date. Lets us recover accounts. |

**Relationships:**
- Has many `souls` (the digital personas they create)
- Has many `conversations`
- Has many `memoryItems` (who uploaded each memory)
- Has many `consentRecords`
- Has many `refreshTokens`
- Has one `userWellbeing` record per day

---

### `refresh_tokens`
Stores active refresh tokens for each user. When a user logs in, a new token is created here.

```prisma
model RefreshToken {
  id        String   @id @default(uuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
  user      User     @relation(...)
}
```

| Column | Purpose |
|--------|---------|
| `token` | A random 128-character hex string. Must be unique. |
| `expiresAt` | 7 days from creation. Expired tokens are rejected. |

**Why a separate table instead of storing in `users`?**
A user can be logged in on multiple devices simultaneously. Each device has its own refresh token. This table has one row per active session.

---

### `souls`
The core of the app. Each soul represents one deceased person's digital profile.

```prisma
model Soul {
  id                   String           @id @default(uuid())
  ownerUserId          String
  displayName          String           // "Dad", "Grandma Rose"
  relationship         Relationship     // enum: parent, child, spouse...
  birthDate            DateTime?
  deathDate            DateTime?
  bio                  String?
  avatarUrl            String?
  coverPhotoUrl        String?
  status               SoulStatus       @default(building)
  readinessScore       Int              @default(0)  // 0-100
  elevenLabsVoiceId    String?          // ID returned by ElevenLabs after cloning
  voiceCloneStatus     VoiceCloneStatus @default(none)
  personaSystemPrompt  String?          // The Claude system prompt built from memories
  personaLastBuiltAt   DateTime?
  consentVerifiedAt    DateTime?
  consentVerifierName  String?
  isPublic             Boolean          @default(false)
  createdAt            DateTime         @default(now())
  updatedAt            DateTime         @updatedAt
  deletedAt            DateTime?
}
```

| Column | Purpose |
|--------|---------|
| `ownerUserId` | Who created this soul (foreign key to `users`) |
| `displayName` | What the user calls this person ("Dad", not "John Smith") |
| `relationship` | Defines emotional context for the AI persona |
| `status` | `building` → `processing` → `ready` (or `archived`) |
| `readinessScore` | 0–100 calculated score. Below 60 = can't start conversation |
| `elevenLabsVoiceId` | Once voice is cloned, we store the ID to use for TTS |
| `voiceCloneStatus` | `none` → `pending` → `processing` → `ready` |
| `personaSystemPrompt` | The big system prompt for Claude that defines this person's personality |
| `consentVerifiedAt` | Timestamp of when consent was completed |
| `isPublic` | Future feature: public memorial pages |

**`SoulStatus` enum values:**
- `building` — Just created, user hasn't added memories yet
- `processing` — Memories uploaded, system is ingesting and building persona
- `ready` — Conversations can begin
- `archived` — Soft-deleted (not actually deleted)

**`VoiceCloneStatus` enum values:**
- `none` — No voice uploaded
- `pending` — Audio uploaded, waiting for ElevenLabs job
- `processing` — ElevenLabs is processing
- `ready` — Voice is cloned and ready
- `failed` — Cloning failed (insufficient audio quality, etc.)

**How `readinessScore` is calculated** (in `soul.service.ts`):
```
+20 points — consent verified
+20 points — at least 3 memories processed
+20 points — at least 2 text memories
+20 points — at least 1 audio memory
+20 points — voice successfully cloned
─────────────────────────
 100 maximum
```
A score of 60+ unlocks conversations.

---

### `memory_items`
Individual pieces of content uploaded for a soul.

```prisma
model MemoryItem {
  id               String                 @id @default(uuid())
  soulId           String
  uploadedBy       String
  type             MemoryType             // audio, text_message, email, letter, photo...
  sourceLabel      String?                // "WhatsApp export 2019-2022"
  s3Key            String?                // path inside S3 bucket
  s3Bucket         String?
  fileSizeBytes    Int?
  durationSeconds  Float?                 // for audio files
  transcription    String?                // Whisper output for audio
  extractedText    String?                // parsed text from documents
  metadata         Json?                  // flexible: dates, participants, etc.
  processingStatus MemoryProcessingStatus @default(pending)
  ingestionJobId   String?               // BullMQ job ID for status tracking
  createdAt        DateTime              @default(now())
}
```

**`MemoryType` enum values:**
| Value | What it is |
|-------|-----------|
| `audio` | Voice recording, voicemail, video with audio |
| `text_message` | WhatsApp, iMessage, SMS export |
| `email` | Email export |
| `letter` | Physical letter (scanned or typed) |
| `photo` | Photo (described by vision AI) |
| `video` | Video file |
| `social_export` | Facebook, Instagram data export |
| `document` | PDF, Word doc, diary |

**Processing flow:**
1. User uploads file → `s3Key` stored, status = `pending`
2. BullMQ job picks it up, status = `processing`
3. For audio: Whisper transcribes it → stored in `transcription`
4. For documents: text is extracted → stored in `extractedText`
5. Status = `complete`
6. `MemoryChunk` records are created (see next table)

---

### `memory_chunks`
Every memory item is broken into smaller pieces ("chunks") for the AI to process.

```prisma
model MemoryChunk {
  id               String   @id @default(uuid())
  memoryItemId     String
  soulId           String   // denormalized for fast filtering
  content          String   // the actual text chunk (max ~500 tokens)
  chunkIndex       Int      // 0, 1, 2... (ordering within the memory)
  pineconeVectorId String?  // ID in Pinecone after embedding
  embeddingModel   String   @default("text-embedding-3-small")
  createdAt        DateTime @default(now())
}
```

**Why chunk memories?**
A WhatsApp export might have thousands of messages and be 500KB of text. We can't put all of that in the AI's context window. Instead:
1. Split into chunks of ~500 tokens each
2. Convert each chunk to a vector using OpenAI embeddings
3. Store vector in Pinecone with the chunk text as metadata
4. At conversation time: find the 5 most relevant chunks and inject them into Claude's prompt

**Example chunking of a WhatsApp export:**
```
Chunk 0: [Dad] 2021-06-15: "Happy birthday kiddo! Can't wait to see you this weekend..."
Chunk 1: [Dad] 2021-07-22: "So proud of you for the promotion. Mom says we need to celebrate..."
Chunk 2: [Dad] 2021-09-10: "Watched your favorite movie last night. Made me think of when you were little..."
```

---

### `consent_records`
Legal record of the user's consent to use the deceased person's data.

```prisma
model ConsentRecord {
  id                   String      @id @default(uuid())
  soulId               String
  userId               String
  consentType          ConsentType // data_use, voice_cloning, ai_persona
  verifierName         String
  verifierRelationship String?
  attestationText      String      // Snapshot of the exact consent text they agreed to
  ipAddress            String?     // For legal evidence
  userAgent            String?     // Browser/device info (for legal evidence)
  consentedAt          DateTime    @default(now())
}
```

**Three required consent types:**
1. `data_use` — "I have the right to upload this person's personal data"
2. `voice_cloning` — "I consent to their voice being cloned"
3. `ai_persona` — "I understand this is an AI simulation, not the real person"

All three must be completed before `soul.consentVerifiedAt` is set.

**Why store `attestationText`?**
Legal compliance. We store the exact text they agreed to at the time. If the terms change later, we have a record of what they actually agreed to.

---

### `conversations`
Each conversation session between a user and a soul.

```prisma
model Conversation {
  id                 String             @id @default(uuid())
  soulId             String
  userId             String
  mode               ConversationMode   @default(text) // text, voice, mixed
  status             ConversationStatus @default(active) // active, ended, flagged
  startedAt          DateTime           @default(now())
  endedAt            DateTime?
  durationSeconds    Int?
  messageCount       Int                @default(0)
  safetyCheckShownAt DateTime?          // When was the last wellbeing check-in shown?
  sessionNotes       String?            // User's private post-session journal notes
}
```

A new `Conversation` is created every time the user clicks "Begin conversation". They can have multiple conversations with the same soul.

**`ConversationStatus` values:**
- `active` — Currently in progress
- `ended` — User ended the session normally
- `flagged` — Flagged for review (e.g., crisis content detected)

---

### `messages`
Individual messages within a conversation.

```prisma
model Message {
  id                  String             @id @default(uuid())
  conversationId      String
  role                MessageRole        // user, soul, system
  contentType         MessageContentType @default(text) // text, audio
  textContent         String?
  audioS3Key          String?            // Path to the TTS audio file in S3
  audioDuration       Float?
  tokensUsed          Int?               // For monitoring AI costs
  retrievedContextIds String[]           // Which memory chunks were used (RAG audit trail)
  createdAt           DateTime           @default(now())
}
```

| Column | Purpose |
|--------|---------|
| `role` | `user` (human), `soul` (AI), `system` (automated messages) |
| `contentType` | Text chat vs. voice conversation |
| `audioS3Key` | When the soul responds with TTS, we save the audio for playback history |
| `retrievedContextIds` | Audit trail: which memories influenced this AI response |

---

### `user_wellbeing`
Daily usage tracking for safety limits.

```prisma
model UserWellbeing {
  id                     String   @id @default(uuid())
  userId                 String
  date                   DateTime @db.Date     // just the date, no time
  totalSessionMinutes    Int      @default(0)
  conversationCount      Int      @default(0)
  safetyCheckResponses   Json?    // user's responses to wellbeing prompts
  flaggedForReview       Boolean  @default(false)

  @@unique([userId, date])        // one record per user per day
}
```

This table is checked **before every conversation starts**:
```typescript
if (wellbeing.totalSessionMinutes >= MAX_DAILY_SESSION_MINUTES) {
  throw new AppError("Daily session limit reached", 429)
}
```

The limit is enforced **server-side** — not just in the UI. Even if someone hacks the client, the server will block them.

---

### `grief_resources`
Static lookup table of crisis hotlines, counseling resources, and articles.

```prisma
model GriefResource {
  id          String            @id @default(uuid())
  title       String
  url         String?
  description String?
  type        GriefResourceType // hotline, article, organization, app
  countryCode String?           // "US", "UK", "AU", or null for global
  tags        String[]          // ["loss", "suicide", "child loss"]
  isActive    Boolean           @default(true)
}
```

These are seeded into the database at startup. Shown on the Wellbeing page and in the crisis modal.

---

## Relationships Summary

| Relationship | Type |
|-------------|------|
| User → Souls | One-to-many (one user has many souls) |
| Soul → MemoryItems | One-to-many |
| MemoryItem → MemoryChunks | One-to-many |
| Soul → Conversations | One-to-many |
| Conversation → Messages | One-to-many |
| User → ConsentRecords | One-to-many |
| User → UserWellbeing | One-to-many (one per day) |
| User → RefreshTokens | One-to-many (one per device) |

---

## What "Soft Delete" Means

We never truly delete users or souls from the database. Instead, we set `deletedAt` to the current timestamp:

```typescript
// "Deleting" a soul:
await prisma.soul.update({
  where: { id: soulId },
  data: { deletedAt: new Date() }
})

// All queries exclude soft-deleted records:
await prisma.soul.findMany({
  where: { ownerUserId: userId, deletedAt: null }
  //                                    ^^^^ only fetch non-deleted
})
```

**Why soft delete?**
- Accidental deletion recovery
- Legal compliance (GDPR requires a verifiable deletion, but also requires audit trails)
- Allows a "grace period" before permanently wiping data

The actual hard delete (removing from S3, Pinecone, ElevenLabs, and PostgreSQL) happens in a background job after the grace period.
