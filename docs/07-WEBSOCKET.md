# 07 — WebSocket / Real-time Communication

## What is WebSocket?

Normal HTTP is like sending a letter:
1. You write a letter (request)
2. Send it
3. Wait
4. Get a reply (response)
5. The conversation is over

WebSocket is like a phone call:
1. You dial (connect)
2. Both parties can talk **at any time**
3. The connection stays open until someone hangs up

**Why we need WebSocket:**
- AI responses arrive **word by word** as they're generated — we can't wait for the full response
- Typing indicators ("soul is thinking...")
- Streaming voice audio back to the browser
- Safety check-in prompts can be sent by the server at any time

---

## Technology: Socket.io

We use Socket.io instead of raw WebSocket because it adds:

| Feature | Why it matters |
|---------|---------------|
| Automatic reconnection | If the connection drops, it reconnects automatically |
| Rooms | We can group sockets (e.g., all sockets in conversation "abc") |
| Event-based API | `socket.emit("event", data)` is cleaner than raw WebSocket |
| HTTP fallback | If WebSocket is blocked (some corporate networks block it), it falls back to long-polling |
| Authentication middleware | We can validate JWT before accepting a connection |

---

## How to Connect (Frontend)

```typescript
// apps/web/src/services/socket.ts
import { io, Socket } from 'socket.io-client'
import { useAuthStore } from '../store/authStore'

let socket: Socket | null = null

export function getSocket(): Socket {
  if (!socket) {
    socket = io('/', {
      autoConnect: false,     // Don't connect immediately
      auth: (cb) => {
        // Dynamically get the current access token
        cb({ token: useAuthStore.getState().accessToken })
      },
    })
  }
  return socket
}

// Connect when entering a conversation
export function connectSocket(): void {
  getSocket().connect()
}

// Disconnect when leaving
export function disconnectSocket(): void {
  socket?.disconnect()
  socket = null
}
```

---

## Authentication

Before any WebSocket events are processed, the server verifies the JWT:

```typescript
// apps/api/src/socket.ts
io.use((socket, next) => {
  try {
    const token = socket.handshake.auth.token  // sent by the client
    const payload = verifyAccessToken(token)
    socket.data.userId = payload.sub           // attach user ID to socket
    next()                                      // allow connection
  } catch {
    next(new Error('Unauthorized'))             // reject connection
  }
})
```

If the token is invalid, the WebSocket connection is rejected immediately.

---

## Event Reference

### Client → Server (messages the browser sends)

---

#### `conversation:join`
Join a conversation room. Must be called before sending messages.

```typescript
// Frontend:
socket.emit('conversation:join', { conversationId: 'conv-uuid-123' })
```

**What the server does:**
1. Verifies the conversation belongs to the authenticated user
2. Verifies the conversation is `active`
3. Adds the socket to room `conv:conv-uuid-123`
4. Stores `conversationId` on the socket for future events

**If the conversation doesn't exist or doesn't belong to the user:**
```json
{ "event": "conversation:error", "data": { "code": "NOT_FOUND", "message": "Conversation not found" } }
```

---

#### `conversation:message`
Send a text message to the soul.

```typescript
socket.emit('conversation:message', { text: 'I miss you so much, Dad.' })
```

**What the server does (in order):**
1. Gets the `conversationId` stored on the socket
2. Runs **crisis detection** on the text
   - If crisis detected → emits `conversation:crisis` → still continues (user can dismiss and continue)
3. Saves the user message to `messages` table in PostgreSQL
4. Emits `conversation:typing` back to the browser
5. Retrieves relevant memory chunks from Pinecone (TODO: Week 5-6)
6. Builds the Claude prompt (TODO: Week 5-6)
7. Calls Claude API with streaming (TODO: Week 5-6)
8. As Claude streams → emits `conversation:message` events back
9. Saves the soul's complete response to `messages` table

---

#### `conversation:audio` *(V2 — not yet built)*
Send a chunk of audio data during a voice conversation.

```typescript
socket.emit('conversation:audio', { chunk: audioBuffer })
// Called repeatedly as the user speaks
```

---

#### `conversation:audio_end` *(V2 — not yet built)*
Signal that the user has stopped speaking.

```typescript
socket.emit('conversation:audio_end')
// Triggers: STT transcription → AI response → TTS audio stream back
```

---

#### `conversation:leave`
Leave the conversation room.

```typescript
socket.emit('conversation:leave')
```

---

### Server → Client (messages the browser receives)

---

#### `conversation:typing`
The soul is "thinking" (AI is generating a response).

```typescript
socket.on('conversation:typing', () => {
  // Show the "..." typing indicator in the UI
  setIsTyping(true)
})
```

---

#### `conversation:message`
A message from the soul (or system).

```typescript
socket.on('conversation:message', (data) => {
  console.log(data)
  // {
  //   role: "soul",
  //   text: "I miss you too, sweetheart. I remember the time we...",
  //   messageId: "msg-uuid-456"
  // }
  setIsTyping(false)
  addMessage(data)
})
```

For **streaming** responses (when Claude is still generating), the event fires multiple times with partial text, and each event contains more of the response.

---

#### `conversation:audio_chunk` *(V2 — not yet built)*
A chunk of TTS audio (the soul "speaking").

```typescript
socket.on('conversation:audio_chunk', ({ chunk }) => {
  // Append to audio buffer and play
  audioPlayer.addChunk(chunk)
})
```

---

#### `conversation:audio_end` *(V2 — not yet built)*
The soul has finished "speaking".

```typescript
socket.on('conversation:audio_end', () => {
  // Signal to the audio player that the stream is complete
})
```

---

#### `conversation:crisis`
Triggered when a crisis keyword is detected in the user's message.

```typescript
socket.on('conversation:crisis', ({ message, resources }) => {
  // Show a full-screen modal with crisis resources
  // { message: "We noticed you may be going through a difficult time...", resources: true }
})
```

This event does **not** block the conversation. After the user dismisses the modal, they can continue. But it's recorded in the database.

---

#### `wellbeing:check_in`
Sent by the server after the user has been in a session for 20+ minutes.

```typescript
socket.on('wellbeing:check_in', ({ prompt }) => {
  // Show a gentle check-in modal
  // prompt: "You've been talking for 20 minutes. How are you feeling?"
})
```

---

#### `soul:status_update`
Sent when a background processing job completes (voice cloning, memory ingestion, etc.).

```typescript
socket.on('soul:status_update', ({ soulId, status }) => {
  // Update the UI: e.g., soul readiness bar increases
  // { soulId: "b7c3a1d2", status: "ready" }
})
```

---

#### `conversation:error`
Any error during the conversation.

```typescript
socket.on('conversation:error', ({ code, message }) => {
  // code: "NOT_FOUND" | "NO_CONVERSATION" | "LIMIT_REACHED" | "INTERNAL_ERROR"
  // message: "Conversation not found"
})
```

---

## The Full Voice Conversation Flow (V2)

This is what will happen in V2 when real-time voice is implemented:

```
[User presses microphone button]
↓
[Browser records audio chunks using MediaRecorder API]
↓
[Browser emits conversation:audio with each chunk]
        ↓
[Server receives audio chunks]
↓
[Server sends audio to OpenAI Whisper for transcription]
↓
[Whisper returns text: "I miss you Dad"]
        ↓
[Server builds Claude prompt with retrieved memories]
↓
[Claude streams response: "I miss you too, sweetheart..."]
↓
[Server sends each sentence to ElevenLabs TTS in real-time]
        ↓
[ElevenLabs streams back audio chunks]
↓
[Server emits conversation:audio_chunk to browser]
        ↓
[Browser plays audio chunks as they arrive]
```

**Target latency:** Under 1.5 seconds from when the user stops speaking to when they hear the first word of the response.

---

## Rooms

Socket.io "rooms" allow the server to send messages to specific groups of sockets.

```typescript
// When user joins conversation "abc":
socket.join('conv:abc')

// Server can send to everyone in that room:
io.to('conv:abc').emit('soul:status_update', { ... })

// Or just to one socket:
socket.emit('wellbeing:check_in', { ... })
```

In our case, there's typically only one socket per conversation room (one user). But rooms are used for future features (e.g., family members watching the same soul build in real-time).
