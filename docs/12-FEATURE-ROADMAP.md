# 12 — Feature Roadmap

## Overview

EchoSoul is built in three phases. Each phase builds on the last.

```
MVP (Weeks 1–12)        V2 (Months 3–6)       V3 (Months 6–12)
Text conversations  →   Voice conversations →  Community features
Web only            →   Mobile app (iOS/Android) →  Advanced persona tools
Core memories       →   More memory types     →  Family collaboration
```

---

## MVP — Weeks 1–12 (Web Only, Text-First)

**Goal:** One working end-to-end conversation. User creates a soul, uploads memories, has a text conversation.

### Authentication ✅ Built
- [x] User registration (email + password)
- [x] User login
- [x] JWT access + refresh token rotation
- [x] Logout (invalidates refresh token)
- [x] Account deletion (soft delete)

### Soul Management ✅ Built
- [x] Create a soul (name, relationship, dates, bio)
- [x] List all souls
- [x] Get soul details
- [x] Edit soul profile
- [x] Delete soul (soft delete)
- [x] Readiness score calculation

### Consent Flow ✅ Built
- [x] 3-type consent verification (data use, voice cloning, AI persona)
- [x] Legal attestation text
- [x] IP address and timestamp recording
- [x] Cannot start conversations without consent

### Memory Upload ✅ Partially built (upload pipeline)
- [x] S3 presigned URL generation
- [x] Memory registration after upload
- [x] Memory deletion
- [ ] Memory ingestion (chunking + embedding) — **Week 3-4**
- [ ] Pinecone vector storage — **Week 3-4**
- [ ] Whisper audio transcription — **Week 3-4**

### Persona Building ⬜ Not yet built
- [ ] Parse text messages (WhatsApp JSON format) — **Week 3**
- [ ] Parse email exports — **Week 3**
- [ ] Parse PDF/document files — **Week 3**
- [ ] Extract personality traits with Claude — **Week 4**
- [ ] Build system prompt — **Week 4**

### AI Conversation ⬜ Not yet built (WS plumbing is built)
- [ ] Pinecone memory retrieval (RAG) — **Week 5**
- [ ] Claude API integration — **Week 5**
- [ ] Streaming responses — **Week 6**
- [ ] Context window management — **Week 6**

### TTS (Text-to-Speech) ⬜ Not yet built
- [ ] ElevenLabs voice clone trigger — **Week 9**
- [ ] TTS for soul responses — **Week 9**
- [ ] Audio storage in S3 — **Week 9**
- [ ] TTS playback in conversation UI — **Week 10**

### Safety Features ✅ Built
- [x] AI disclosure banner in conversation
- [x] Server-side session limits
- [x] Crisis keyword detection
- [x] Wellbeing page with resources
- [x] Wellbeing check-in API
- [ ] Crisis resource modal in conversation — **Week 7-8**
- [ ] Cooldown after limit breach — **Week 7-8**

### Web UI ✅ Built
- [x] Landing page
- [x] Login / Register
- [x] Dashboard with soul cards
- [x] 4-step soul creation wizard
- [x] Conversation page (with placeholder AI response)
- [x] Wellbeing page
- [ ] Memory upload UI (real file upload) — **Week 3-4**
- [ ] Soul build progress indicator — **Week 4**
- [ ] Voice TTS playback controls — **Week 9-10**

---

## V2 — Months 3–6 (Voice + Mobile)

**Goal:** Real-time voice conversations. iOS and Android app.

### Real-Time Voice
- [ ] WebSocket audio streaming (client → server)
- [ ] Real-time Whisper STT (server-side)
- [ ] ElevenLabs streaming TTS (sentence-by-sentence for low latency)
- [ ] Voice waveform visualizer (animated while speaking)
- [ ] Voice activity detection (knows when user stopped speaking)
- [ ] Target: < 1.5s end-to-end latency

### Mobile App (React Native + Expo)
- [ ] Project scaffolding (`apps/mobile/`)
- [ ] Navigation setup (React Navigation)
- [ ] Auth screens (Login, Register)
- [ ] Dashboard screen
- [ ] Soul creation wizard
- [ ] Conversation screen with voice
- [ ] Wellbeing screen
- [ ] Push notifications (for processing completion)
- [ ] Background audio playback

### More Memory Types
- [ ] Audio recordings parser (transcribe + embed)
- [ ] Photo upload with AI description (GPT-4 Vision)
- [ ] WhatsApp export parser (JSON format)
- [ ] iMessage export parser
- [ ] Facebook Messenger export parser

### Soul Readiness Gate
- [ ] Minimum readiness score (60) required before conversations
- [ ] Detailed readiness checklist in UI
- [ ] "Soul quality tips" in the upload flow

### Stripe Billing
- [ ] Subscription plans (free, basic, premium)
- [ ] Stripe checkout flow
- [ ] Usage limits per tier:
  - Free: 1 soul, 10 messages/day
  - Basic: 3 souls, 60 min/day
  - Premium: unlimited souls, 180 min/day
- [ ] Billing management page

### Session Journaling
- [ ] Post-conversation note-taking UI
- [ ] Notes saved to `conversations.sessionNotes`
- [ ] Journal history page

### Usage Analytics for Users
- [ ] Weekly usage summary email
- [ ] In-app usage history chart
- [ ] Streak tracking (days of use)

---

## V3 — Months 6–12 (Community + Advanced)

**Goal:** Multi-user collaboration, advanced persona tools, enterprise.

### Family Collaboration
- [ ] Invite family members to contribute memories to a soul
- [ ] Permission levels (read-only, contribute, manage)
- [ ] Merge memory sources from multiple contributors
- [ ] Activity feed (see new memories added by family)

### Public Memorial Mode
- [ ] Toggle a soul to "public"
- [ ] Shareable memorial URL
- [ ] Visitors can browse memories (read-only)
- [ ] Visitors cannot have conversations (privacy)
- [ ] Custom domain for memorial pages

### Persona Refinement
- [ ] "That's not right" button on any soul response
- [ ] Flagged responses reviewed, used to improve system prompt
- [ ] "Confidence level" indicator on responses
- [ ] Soul "version history" (see how the persona evolved)

### Advanced Export
- [ ] Conversation transcript export (PDF)
- [ ] Memorial book generator (printable PDF with memories + conversations)
- [ ] All data export (GDPR compliance)

### Grief Therapy Integration
- [ ] Opt-in to share session summaries with a licensed therapist
- [ ] Direct referral to therapist network
- [ ] "Safe mode" for therapist-supervised sessions

### Multi-Language Support
- [ ] UI in Spanish, French, German, Portuguese, Arabic, Japanese
- [ ] Non-English soul personas (AI responds in the soul's language)
- [ ] Multilingual memory ingestion

### Video Avatar (Experimental)
- [ ] Integration with D-ID or HeyGen
- [ ] Generate a video avatar that speaks with the soul's cloned voice
- [ ] High bar: only if we can make it look natural, not uncanny valley

### "Living Consent" Feature
- [ ] While alive, users can pre-authorize their own EchoSoul
- [ ] Specify who can access it after death
- [ ] Can set expiry (e.g., only available for 5 years after death)
- [ ] Legally signed document uploaded

---

## What We Deliberately Won't Build (Ever)

| Feature | Why not |
|---------|---------|
| Real-time deception mode (hide that it's AI) | Unethical |
| Soul-to-soul conversations | Too many unknowns about psychological impact |
| Children's memorial profiles | Needs specialized ethical guidance and parental consent |
| Data selling | Hard no |
| Political or religious opinion generation | Too volatile, could misrepresent the deceased |
| Intimate/romantic personas | Could enable deeply unhealthy dynamics |

---

## How to Track Progress

All implementation work is tracked on the GitHub project board. Each roadmap item becomes:
1. A GitHub issue (with description and acceptance criteria)
2. Assigned to a developer and sprint
3. Linked to a pull request when implemented
4. Closed when merged and tested
