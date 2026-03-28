# 10 — Safety and Ethics

## Why This Chapter Matters

EchoSoul is not a typical app. It engages with people at their most vulnerable — deep in grief, missing someone who died. **Every engineering decision has a human consequence.**

This document explains the specific safety features built into EchoSoul and the ethical reasoning behind them.

---

## The Core Ethical Questions

### 1. "Can you model a deceased person without their consent?"

You cannot get consent from someone who has died. This is the central tension.

**Our approach:**
- We require the uploader to verify they have the legal right to use this person's data
- The `consent_records` table stores formal attestation with timestamp and IP
- We plan to add a "living consent" feature: people can pre-authorize their own EchoSoul while still alive
- Terms of service explicitly states: if a rightful party objects to a soul's existence, we will delete it

**Who has the right to upload?**
- Next of kin (spouse, child, parent, sibling)
- Legal executor of the estate
- Someone the person explicitly authorized while living

---

### 2. "What if someone becomes psychologically dependent on it?"

This is the biggest risk. Some users may find the AI so comforting that they use it instead of:
- Talking to real people
- Getting professional grief therapy
- Processing the loss in healthy ways

**Our mitigations:**

#### Hard session limits (server-enforced)
```typescript
// apps/api/src/middleware/grievingSafety.ts
if (wellbeing.totalSessionMinutes >= env.MAX_DAILY_SESSION_MINUTES) {
  throw new AppError("Daily session limit reached (60 min). Try again tomorrow.", 429)
}
```

This is checked **on the server**, not just in the UI. Even if a hacker disables the client-side limit, the server will still block them.

#### Wellbeing check-ins
After 20 minutes in a session:
```
Server sends: wellbeing:check_in event
Browser shows: "You've been talking for 20 minutes.
                How are you feeling right now?"
```
Every 30 minutes thereafter. The user's responses are stored in `user_wellbeing.safetyCheckResponses`.

#### The AI itself discourages dependency
The system prompt instructs Claude:
```
Occasionally, when appropriate, suggest the user also
talk to the living people in their life. You are a
complement to human connection, not a replacement.
```

#### Cooling-off period (future)
After 7 consecutive days of use, impose a 24-hour mandatory break.
Message: "Take a day to be present with the people around you.
          We'll be here when you're ready."

---

### 3. "What if the AI says something deeply wrong?"

Example: The AI invents a memory that never happened, or says something the real person would never say.

**Our mitigations:**

#### System prompt guardrails
```
You only speak from the memories you have been given.
If you do not have information about a topic, say so warmly.
NEVER invent specific facts, dates, events, or opinions.
```

#### Low-confidence response behavior
If Pinecone search returns no relevant memories (similarity below threshold):
```
Soul responds: "You know, I haven't thought much about that.
               Tell me what made you bring it up."

NOT: "Oh yes, I remember that time we..."  [invented]
```

#### User flagging (future)
Users will be able to flag a response as "that's not right". This logs the response for review and can trigger persona refinement.

---

### 4. "What if the app is used by someone in crisis?"

A user actively considering self-harm should never rely on an AI for help.

**Our crisis detection system:**

```typescript
// apps/api/src/middleware/grievingSafety.ts
const CRISIS_KEYWORDS = [
  'kill myself', 'end my life', 'suicide',
  'want to die', 'not worth living', "can't go on",
  'no reason to live', 'harm myself', 'self harm',
]

export function detectCrisis(text: string): boolean {
  const lower = text.toLowerCase()
  return CRISIS_KEYWORDS.some((keyword) => lower.includes(keyword))
}
```

This runs on **every user message**, before the message is sent to Claude.

**If crisis is detected:**
1. Server emits `conversation:crisis` to the browser
2. Browser shows a full-screen modal with:
   - "We noticed you may be going through a difficult time"
   - Crisis Text Line: Text HOME to 741741
   - 988 Suicide & Crisis Lifeline
   - A prompt to call a trusted person
3. The conversation can continue after the user dismisses the modal

**Why not end the conversation?**
Abruptly cutting off the conversation might make things worse. Showing resources and letting them continue is gentler. The event is logged for potential review.

---

### 5. "What happens to the data after deletion?"

Users have the right to completely erase their data (GDPR "right to erasure").

**Deletion pipeline (triggered when a soul is deleted):**
1. Delete all messages and conversations from PostgreSQL
2. Delete all memory chunks from PostgreSQL (removes Pinecone references)
3. Delete all memory items from PostgreSQL
4. Delete all S3 objects under `souls/{soulId}/`
5. Delete vectors from Pinecone namespace
6. Call ElevenLabs API to delete the cloned voice
7. Delete the soul record itself
8. Log the deletion in an audit table (this cannot be deleted — legal compliance)

For account deletion, the above runs for all souls, then the user record is deleted.

**Timeline:** Data deletion completes within 24 hours (runs as a background job).

**What's NOT deleted:** Anonymized, non-identifiable usage statistics (aggregate counts, no content). These are used to improve the product.

---

## Safety Features Summary Table

| Feature | Where it lives | What it does |
|---------|---------------|-------------|
| **AI Disclosure Banner** | `ConversationPage.tsx` | Always-visible amber banner stating "This is an AI simulation" |
| **Server-side session limits** | `grievingSafety.ts` middleware | Blocks new conversations after daily limit |
| **Crisis keyword detection** | `grievingSafety.ts` | Scans every message for distress phrases |
| **Crisis resource modal** | `ConversationPage.tsx` | Shown when crisis is detected |
| **Wellbeing check-ins** | Socket.io (every 20 min) | Prompts the user to check in on their wellbeing |
| **Consent verification** | `Step4ConsentVerification.tsx` | Cannot be skipped; legally recorded |
| **Dependency prevention in AI** | Claude system prompt | AI is instructed to discourage unhealthy reliance |
| **Grief resources page** | `WellbeingPage.tsx` | Always accessible hotlines and counselors |
| **Right to erasure** | Deletion pipeline | Full data wipe across all systems |
| **Encrypted S3 files** | S3 bucket policy | All files encrypted at rest |
| **No PII in logs** | Pino logger config | Message content is never logged in plaintext |

---

## The "Always Visible" Disclosure

The amber banner at the top of every conversation:

```
⚠️ This is an AI simulation — not a real person.
   EchoSoul uses artificial intelligence to create responses
   based on uploaded memories.  Grief resources →
```

**Why can't it be hidden?**
1. Legal: In many jurisdictions, disclosing AI identity is becoming legally required
2. Ethical: Users must always be clear about what they're talking to
3. Psychological safety: The reminder helps users stay grounded in reality

The banner links directly to the Wellbeing page where crisis resources are listed.

---

## What the AI Will Always Say

If a user sincerely asks "Are you really my dad?" or "Are you actually a real person?", the AI must respond:

```
"No, I'm not the real [name]. I'm an AI memorial created by EchoSoul,
 built from memories and recordings that were shared. I can't replace
 the real person — no one can. But I'm here to help you feel connected
 to the memories and love you shared."
```

This is hard-coded in the system prompt and cannot be overridden.

---

## Partnership with Grief Organizations

Future plans:
- Integrate links and direct referral to licensed grief counselors
- Partner with organizations like GriefShare, the Dougy Center, AFSP
- Offer a "professional oversight" mode where a licensed therapist can see session summaries (with user consent)
- Provide resources specific to different types of loss (suicide, sudden death, child loss, pet loss)

---

## What We Deliberately Chose NOT to Build

| Feature | Reason we excluded it |
|---------|----------------------|
| Unlimited sessions | Would enable unhealthy dependency |
| "Forget you're talking to AI" mode | Unethical; violates consent |
| Children's profiles (deceased children) | Too sensitive; deferred to V4 with specialist guidance |
| Public conversations (others watch) | Privacy violation for the deceased |
| AI that argues the user is wrong | Could damage grieving users |
| Session data sold to third parties | Hard no. Ever. |

---

## A Note on Responsibility

EchoSoul is a tool. Like all tools, it can be used well or poorly. We've done everything technically feasible to make it safe. But we also acknowledge:

- Some users will use it too much
- Some conversations will be painful
- No safety system is perfect

That's why we encourage every user to also:
- Talk to real people they trust
- Consider professional grief counseling if they're struggling
- Take breaks from the app when it feels overwhelming

The app will always make this easy. The "Wellbeing & Resources" page is one click away from anywhere in the app.
