# 06 — Backend API Reference

## What is a REST API?

A REST API is how the frontend (browser/mobile app) talks to the backend (server). The browser sends an **HTTP request** to a specific URL (called an endpoint), and the server responds with data (usually JSON).

**HTTP Methods:**
| Method | Meaning | Example |
|--------|---------|---------|
| `GET` | Fetch data | "Give me the list of souls" |
| `POST` | Create something | "Create a new soul" |
| `PATCH` | Update something | "Update this soul's bio" |
| `DELETE` | Remove something | "Delete this soul" |

**Base URL:** `http://localhost:3001/api/v1` (in development)

---

## Authentication

Most endpoints require authentication. You must include a JWT access token in the `Authorization` header:

```http
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Endpoints marked with 🔒 require authentication.

---

## Auth Endpoints — `/api/v1/auth`

### `POST /auth/register`
Create a new user account.

**Request body:**
```json
{
  "email": "user@example.com",
  "password": "mypassword123",
  "fullName": "Sarah Johnson"
}
```

**Validation:**
- `email` — must be valid email format
- `password` — minimum 8 characters
- `fullName` — 1–100 characters

**Success response (201):**
```json
{
  "user": {
    "id": "a3f8c2d1-...",
    "email": "user@example.com",
    "fullName": "Sarah Johnson",
    "subscriptionTier": "free",
    "isEmailVerified": false,
    "createdAt": "2026-03-28T10:00:00Z"
  },
  "accessToken": "eyJhbGciOiJIUzI1NiIs..."
}
```
A `refreshToken` is also set as an **HTTP-only cookie** (not visible in the response body — the browser handles it automatically).

**Error responses:**
- `409 Conflict` — Email already registered
- `400 Bad Request` — Validation failed

---

### `POST /auth/login`
Log in with email and password.

**Request body:**
```json
{
  "email": "user@example.com",
  "password": "mypassword123"
}
```

**Success response (200):**
```json
{
  "user": { "id": "...", "email": "...", ... },
  "accessToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Error responses:**
- `401 Unauthorized` — Wrong email or password (we always return the same message to prevent email enumeration attacks)

---

### `POST /auth/refresh`
Get a new access token using the refresh token (stored in cookie).

**No request body needed** — the refresh token comes from the cookie.

**Success response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

This also **rotates** the refresh token — the old one is deleted and a new one is set in the cookie. This means if someone stole your refresh token, it becomes invalid the moment you use the real one.

---

### `POST /auth/logout`
Invalidate the current session.

Deletes the refresh token from the database and clears the cookie.

**Success response: `204 No Content`**

---

### `DELETE /auth/account` 🔒
Soft-delete the user's account.

Triggers a background job to delete all their data from S3, Pinecone, ElevenLabs, and eventually PostgreSQL.

**Success response: `204 No Content`**

---

## Soul Endpoints — `/api/v1/souls` 🔒

All soul endpoints require authentication. Users can only access their own souls.

### `GET /souls`
List all souls belonging to the authenticated user.

**Success response (200):**
```json
{
  "souls": [
    {
      "id": "b7c3a1d2-...",
      "displayName": "Dad",
      "relationship": "parent",
      "avatarUrl": null,
      "status": "ready",
      "readinessScore": 80,
      "voiceCloneStatus": "ready",
      "consentVerifiedAt": "2026-03-20T14:30:00Z",
      "createdAt": "2026-03-15T09:00:00Z"
    }
  ]
}
```

---

### `POST /souls`
Create a new soul profile.

**Request body:**
```json
{
  "displayName": "Dad",
  "relationship": "parent",
  "birthDate": "1955-08-12",
  "deathDate": "2024-01-03",
  "bio": "My dad was a civil engineer who loved fishing and making everyone laugh..."
}
```

**`relationship` must be one of:** `parent`, `child`, `spouse`, `sibling`, `grandparent`, `grandchild`, `friend`, `colleague`, `other`

**Success response (201):**
```json
{
  "soul": {
    "id": "new-uuid",
    "displayName": "Dad",
    "status": "building",
    "readinessScore": 0,
    ...
  }
}
```

---

### `GET /souls/:soulId`
Get full details of a specific soul.

**Success response (200):**
```json
{
  "soul": {
    "id": "b7c3a1d2",
    "ownerUserId": "a3f8c2d1",
    "displayName": "Dad",
    "relationship": "parent",
    "bio": "...",
    "status": "ready",
    "readinessScore": 80,
    "voiceCloneStatus": "ready",
    "elevenLabsVoiceId": "xyz123",
    "personaLastBuiltAt": "2026-03-18T12:00:00Z",
    "consentVerifiedAt": "2026-03-16T15:00:00Z",
    ...
  }
}
```

---

### `PATCH /souls/:soulId`
Update a soul's profile details.

**Request body (all fields optional):**
```json
{
  "bio": "Updated bio text",
  "avatarUrl": "https://s3.amazonaws.com/...",
  "isPublic": false
}
```

---

### `DELETE /souls/:soulId`
Soft-delete a soul (30-day recovery window).

**Success response: `204 No Content`**

---

### `GET /souls/:soulId/readiness`
Get the detailed readiness breakdown for a soul.

**Success response (200):**
```json
{
  "score": 60,
  "hasVoice": false,
  "memoryCount": 5,
  "textMemoryCount": 4,
  "audioMemoryCount": 1,
  "consentVerified": true,
  "isReady": true
}
```

---

### `POST /souls/:soulId/consent`
Submit a consent record for a soul.

**Request body:**
```json
{
  "consentType": "voice_cloning",
  "verifierName": "Sarah Johnson",
  "verifierRelationship": "Daughter",
  "attestationText": "I, Sarah Johnson, attest that I have the right to..."
}
```

**`consentType` must be one of:** `data_use`, `voice_cloning`, `ai_persona`

Call this endpoint 3 times (once for each type) to fully verify consent.

---

### `GET /souls/:soulId/consent`
Get all consent records for a soul.

---

## Memory Endpoints — `/api/v1/souls/:soulId/memories` 🔒

### `GET /souls/:soulId/memories`
List all memory items for a soul.

**Success response (200):**
```json
{
  "memories": [
    {
      "id": "mem-uuid",
      "type": "audio",
      "sourceLabel": "Voicemail from Christmas 2022",
      "fileSizeBytes": 2048000,
      "durationSeconds": 45.2,
      "processingStatus": "complete",
      "createdAt": "2026-03-17T10:00:00Z"
    }
  ]
}
```

---

### `POST /souls/:soulId/memories/upload-url`
Get a pre-signed S3 URL for direct file upload.

**How file uploads work:**
1. Frontend calls this endpoint to get a secure, temporary upload URL
2. Frontend uploads the file directly to S3 (bypasses our server)
3. Frontend calls `POST /memories` to register the completed upload

**Request body:**
```json
{
  "type": "audio",
  "filename": "voicemail.mp3",
  "contentType": "audio/mpeg"
}
```

**Success response (200):**
```json
{
  "uploadUrl": "https://s3.amazonaws.com/echosoul-media/souls/uuid/memories/uuid.mp3?X-Amz-Signature=...",
  "s3Key": "souls/b7c3a1d2/memories/a1b2c3d4.mp3"
}
```

The `uploadUrl` is valid for **1 hour**. After that, it expires.

---

### `POST /souls/:soulId/memories`
Register a completed file upload and trigger background processing.

**Request body:**
```json
{
  "type": "audio",
  "sourceLabel": "Voicemail from Christmas 2022",
  "s3Key": "souls/b7c3a1d2/memories/a1b2c3d4.mp3",
  "fileSizeBytes": 2048000,
  "durationSeconds": 45.2
}
```

**What happens after:**
1. Record saved to `memory_items` with `processingStatus: "pending"`
2. Background job queued (BullMQ)
3. Job processes: transcribes audio → chunks text → creates embeddings → stores in Pinecone
4. `processingStatus` updated to `"complete"`

---

### `DELETE /souls/:soulId/memories/:memoryId`
Delete a memory item. Removes from S3 and triggers persona rebuild.

---

## Conversation Endpoints — `/api/v1/conversations` 🔒

### `POST /conversations`
Start a new conversation session.

**Request body:**
```json
{
  "soulId": "b7c3a1d2-...",
  "mode": "text"
}
```

**Pre-conditions (server checks before creating):**
- Soul must have `status: "ready"`
- Soul must have `consentVerifiedAt` set
- User must not have exceeded daily session limit

**Success response (201):**
```json
{
  "conversation": {
    "id": "conv-uuid",
    "soulId": "...",
    "mode": "text",
    "status": "active",
    "startedAt": "2026-03-28T14:00:00Z"
  }
}
```

---

### `GET /conversations`
List all the user's past conversations.

---

### `GET /conversations/:id/messages`
Get all messages from a conversation (paginated).

**Success response (200):**
```json
{
  "messages": [
    {
      "id": "msg-uuid",
      "role": "user",
      "contentType": "text",
      "textContent": "I miss you so much",
      "createdAt": "2026-03-28T14:01:00Z"
    },
    {
      "id": "msg-uuid-2",
      "role": "soul",
      "contentType": "text",
      "textContent": "I'm always here with you, sweetheart...",
      "createdAt": "2026-03-28T14:01:03Z"
    }
  ]
}
```

---

### `PATCH /conversations/:id`
End a conversation (sets `status: "ended"` and calculates duration).

---

### `POST /conversations/:id/note`
Add a private journal note after a session.

**Request body:**
```json
{
  "note": "Today felt really healing. I needed to hear that."
}
```

---

## Wellbeing Endpoints — `/api/v1/wellbeing` 🔒

### `GET /wellbeing/status`
Get today's usage stats and remaining limit.

**Success response (200):**
```json
{
  "todayMinutes": 23,
  "todayConversations": 2,
  "dailyLimitMinutes": 60,
  "remainingMinutes": 37
}
```

---

### `GET /wellbeing/resources`
Get a list of grief support resources.

**Success response (200):**
```json
{
  "resources": [
    {
      "id": "res-uuid",
      "title": "988 Suicide & Crisis Lifeline",
      "url": null,
      "description": "Call or text 988",
      "type": "hotline",
      "countryCode": "US"
    }
  ]
}
```

---

### `POST /wellbeing/check-in`
Submit a response to a wellbeing check-in prompt (shown during long sessions).

**Request body:**
```json
{
  "response": "I'm okay, this is helping me"
}
```

---

## Error Format

All errors follow the same format:

```json
{
  "error": {
    "message": "Human-readable description",
    "code": "MACHINE_READABLE_CODE"   // optional
  }
}
```

**Common HTTP status codes:**
| Code | Meaning | Example |
|------|---------|---------|
| `200` | OK | Successful GET |
| `201` | Created | Successful POST |
| `204` | No Content | Successful DELETE |
| `400` | Bad Request | Validation failed |
| `401` | Unauthorized | Missing or invalid token |
| `403` | Forbidden | You don't have permission |
| `404` | Not Found | Soul doesn't exist |
| `409` | Conflict | Email already registered |
| `422` | Unprocessable | Soul not ready for conversation |
| `429` | Too Many Requests | Rate limit or session limit hit |
| `500` | Server Error | Something unexpected went wrong |

---

## Health Check

### `GET /api/v1/health`
Check if the server is running. No authentication required.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2026-03-28T14:00:00Z"
}
```

---

## Rate Limiting

| Endpoint group | Limit |
|---------------|-------|
| `POST /auth/register` | 10 requests per 15 min per IP |
| `POST /auth/login` | 10 requests per 15 min per IP |
| All other `/api` endpoints | 120 requests per minute per IP |

When you hit the limit, you get a `429 Too Many Requests` response.
