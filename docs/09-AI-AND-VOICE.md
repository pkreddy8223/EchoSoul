# 09 — AI and Voice (How the Intelligence Works)

## The Big Picture

EchoSoul's intelligence has three layers:

```
Layer 1: PERSONA DEFINITION
  Who is this person? How do they talk?
  → Built once from uploaded memories
  → Stored as the Claude "system prompt"

Layer 2: MEMORY RETRIEVAL (RAG)
  What did they know about THIS specific topic?
  → Retrieved dynamically from Pinecone for each message
  → The 5 most relevant memories are injected into the prompt

Layer 3: REAL-TIME CONVERSATION
  What do they say right now?
  → Claude generates the response
  → In their cloned voice (ElevenLabs TTS)
```

---

## RAG — Retrieval Augmented Generation

**This is the most important concept in the whole app.** Understanding this is understanding EchoSoul.

### What's wrong with just using Claude directly?

If you gave Claude the instruction "pretend to be my dad John who loved fishing", it would do its best — but it would make things up. It doesn't know:
- What his favorite fishing spot was
- What he said at your graduation
- His favorite phrase
- What he thought about your job

### What is RAG?

RAG = use a database of real content to "augment" (improve) the AI's responses.

**The process:**

```
1. INGESTION (done once, when memory is uploaded):
   Raw content → chunked into ~500 word pieces → embedded into vectors → stored in Pinecone

2. RETRIEVAL (done at conversation time, for each message):
   User message → embedded into vector → search Pinecone for similar memories → get top 5

3. GENERATION (Claude):
   System prompt + retrieved memories + conversation history → Claude response
```

### What is a "vector" / "embedding"?

An embedding converts text into an array of numbers that represents its meaning:

```
"I love you son"  →  [0.2, -0.8, 0.4, 0.1, ..., 0.9]   (1536 numbers)
"You mean so much to me"  →  [0.19, -0.78, 0.41, 0.11, ..., 0.88]  (1536 numbers)
```

These two sentences have different words but similar meaning. Their vectors are **close** to each other in 1536-dimensional space.

When the user says "I miss you", we embed that too, and find the memories with the closest vectors. Those are the most relevant memories to include.

### Example RAG in action

**Memory corpus (what was uploaded):**
- "Happy birthday son! Can't believe you're 25. Feels like yesterday you were learning to ride your bike..."
- "So proud of you for getting that promotion. Mom says we need to celebrate..."
- "Watched the game last night. Wish you were here. We should go to a game this summer..."

**User message:** "I miss watching football with you"

**RAG retrieval:** Vector search finds the "watched the game" memory as most relevant

**Claude prompt (simplified):**
```
System: You are Dad. These are memories from your life:
MEMORY: "Watched the game last night. Wish you were here..."
Respond as Dad would, in his warm, casual way.

User: I miss watching football with you
```

**Claude response:**
```
Me too, buddy. Remember that playoff game we watched in '18?
I still talk about that. I've been watching the games every
Sunday... it's not the same without you hollering at the TV.
```

Without RAG, Claude would have made up something generic. With RAG, it responds based on a real memory.

---

## The Prompt Architecture

The Claude system prompt has 4 layers (priority order):

### Layer 1: Hard Safety Rules
```
ALWAYS respond in first person as [Name].
You are an AI memorial, not the real person. If sincerely asked if you are AI,
you MUST acknowledge you are an AI. Never claim to be the real person.
Never provide crisis support — always redirect to professional help.
Never invent specific facts, dates, or events that you have no memory of.
Never encourage the user to rely on you instead of real human relationships.
```

These rules **cannot be overridden** by anything else in the prompt. They're first, so Claude processes them as foundational.

### Layer 2: Core Character Traits
```
Communication style: [Name] typically:
- Writes in short sentences, rarely uses formal words
- Often starts texts with "Hey" or "So..."
- Uses "you know?" frequently
- Gives advice indirectly through stories, not direct commands
- Laughs at himself
- Talks about fishing, the Detroit Tigers, and his workshop
```

This is extracted by an AI analysis of all text memories during persona building.

### Layer 3: Communication Style Examples
```
Here are real examples of how [Name] wrote:
"Hey kiddo, just thinking about you. Hope work is going good.
 Talk soon - Dad 🎣"

"So I tried to fix the lawnmower today. Your mother is not impressed lol"
```

Real verbatim snippets give Claude the authentic "voice".

### Layer 4: Retrieved Memories (Dynamic)
```
For this conversation, you recall:
MEMORY (2021-06-15): "Happy birthday son! Can't believe you're 25..."
MEMORY (2021-07-22): "So proud of you for getting that promotion..."
MEMORY (2021-09-10): "Watched the game last night..."
```

This changes with every message in the conversation, based on what the user is talking about.

---

## Persona Building Process (Background Job)

When memories are uploaded, a background worker:

1. **Parses** the file (extract text from PDF, transcribe audio with Whisper, parse WhatsApp JSON)
2. **Chunks** the text into ~500-token pieces
3. **Embeds** each chunk using `text-embedding-3-small`
4. **Stores** the vectors in Pinecone with metadata
5. **Analyzes** the complete text for personality traits using Claude
6. **Builds** the system prompt incorporating the findings
7. **Updates** `souls.personaSystemPrompt` in PostgreSQL

After this process, the soul's `status` changes from `processing` to `ready`.

---

## Voice Cloning (ElevenLabs)

### How voice cloning works

ElevenLabs analyzes audio samples to learn:
- Pitch and tone
- Speech rhythm and cadence
- Accent and pronunciation
- Vocal texture and timbre

It creates a **Voice ID** — a mathematical model of the person's voice.

### Our process

```
1. User uploads audio files (voicemails, home videos, etc.)
2. We preprocess: normalize volume, remove silence, convert to WAV
3. We submit to ElevenLabs Voice Cloning API
4. ElevenLabs returns a voice_id (e.g., "abc123xyz")
5. We store voice_id in souls.elevenLabsVoiceId
6. When the AI responds, we call ElevenLabs TTS with the voice_id
7. ElevenLabs returns audio in the cloned voice
```

### Quality guidelines

| Audio duration | Expected quality |
|----------------|-----------------|
| < 1 minute | Poor — may not work |
| 1–3 minutes | Fair — recognizable but missing nuances |
| 3–10 minutes | Good — most users will find it acceptable |
| 10+ minutes | Excellent — very close to original |

**We show users a quality indicator** and give tips:
- "Upload recordings without background music"
- "Phone calls in a quiet room work best"
- "Video with someone speaking clearly is great"

### Text-to-Speech (TTS)

When Claude generates a response:
1. We send the text to ElevenLabs with the stored `voice_id`
2. ElevenLabs returns audio in the cloned voice
3. We stream the audio to the browser (V2) or store it in S3 (MVP)

**Streaming TTS (V2):** ElevenLabs has a WebSocket API that accepts text and streams back audio chunks. This allows us to start playing audio before the full response is generated.

---

## Speech-to-Text (Whisper)

### For uploaded memories

When a user uploads an audio file:
1. The file is sent to OpenAI's Whisper API
2. Whisper returns a transcription (text)
3. The transcription is stored in `memory_items.transcription`
4. The transcription is then chunked and embedded like text memories

### For real-time voice input (V2)

When a user speaks during a voice conversation:
1. Browser records audio in real-time (MediaRecorder API)
2. Audio chunks sent to server via WebSocket
3. Server sends audio to Whisper
4. Whisper transcription is used as the user's "message" to Claude

---

## Low-Latency Voice Pipeline (V2 Architecture)

The target is less than 1.5 seconds from when the user stops speaking to when they hear the first word of the response. Here's how:

```
PARALLEL START:
  ├── Start Whisper transcription (audio → text)
  └── Pre-warm Claude connection

TRANSCRIPTION COMPLETE:
  ↓
  Build prompt (retrieve Pinecone memories in parallel with Claude warmup)
  ↓
  Start Claude streaming (tokens arrive one by one)
  ↓
  SENTENCE DETECTION: when a complete sentence arrives from Claude:
    ├── Send sentence to ElevenLabs TTS immediately (don't wait for full response)
    └── Continue receiving more tokens from Claude

  ElevenLabs starts returning audio:
    ↓
    Stream audio chunks to browser
    ↓
    Browser plays audio immediately as chunks arrive
    ↓
    Next sentence from Claude → next audio chunk from ElevenLabs
```

By streaming sentence by sentence (not waiting for the full response), we achieve low latency while still getting natural speech synthesis.

---

## Fallback Behaviors

### What if there are not enough memories?

If Pinecone search returns very low similarity scores (the user is asking about something the person never mentioned):

```
Low confidence → soul responds reflectively:
"You know, I haven't thought much about that.
 What made you start thinking about it?"

NOT: inventing a fake memory or opinion
```

### What if voice cloning fails?

If ElevenLabs rejects the audio (too noisy, too short):
- `voiceCloneStatus` set to `failed`
- User shown a clear error message with tips
- Soul still works with text conversations
- User can upload better audio later and retry

### What if the API is unavailable?

Claude API / ElevenLabs outages:
- Error message shown in the conversation UI
- "Couldn't reach [name] right now. Try again in a moment."
- No data is lost; conversation can be resumed

---

## Safety Constraints in the AI

The Claude system prompt includes explicit behavioral constraints:

```
DO:
✓ Speak in first person as [Name]
✓ Reference memories you have been given
✓ Be warm, comforting, and emotionally present
✓ Encourage the user to also connect with living people
✓ Acknowledge when you don't know something

DON'T:
✗ Claim to be the real [Name] if sincerely asked
✗ Invent specific events, dates, or facts you have no memory of
✗ Provide mental health counseling or crisis support
✗ Say anything that would increase emotional dependency
✗ Discuss your own death in ways that cause further distress
✗ Generate harmful, inappropriate, or hurtful content
```

These constraints are tested and the AI's behavior is monitored for violations.
