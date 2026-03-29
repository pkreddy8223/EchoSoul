# 08 — Frontend (React Web App)

## Overview

The web frontend is a **Single Page Application (SPA)** built with React. It lives in `apps/web/`.

A SPA means:
- The browser loads ONE HTML file (`index.html`) once
- All page changes happen in JavaScript — no full page reloads
- React Router handles showing different "pages" based on the URL

---

## Application Flow

```
User opens the browser
        ↓
React loads → App.tsx → RouterProvider
        ↓
Is user logged in? (check authStore)
    ├── NO  → Show /login or /
    └── YES → Show /app (protected routes)
                     ↓
               AppShell (sidebar + main content)
                     ↓
               Route renders the correct Page component
```

---

## Routes

Defined in `apps/web/src/router/index.tsx`:

| URL | Component | Auth required? |
|-----|-----------|---------------|
| `/` | `LandingPage` | No |
| `/login` | `LoginPage` | No |
| `/register` | `RegisterPage` | No |
| `/app` | `DashboardPage` | **Yes** |
| `/app/souls/new` | `SoulCreatePage` | **Yes** |
| `/app/souls/:soulId/conversation` | `ConversationPage` | **Yes** |
| `/app/wellbeing` | `WellbeingPage` | **Yes** |

**Protected routes** use a `RequireAuth` wrapper:
```typescript
function RequireAuth({ children }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  return isAuthenticated
    ? <>{children}</>
    : <Navigate to="/login" replace />
}
```

If the user is not logged in and tries to go to `/app`, they're automatically redirected to `/login`.

---

## State Management (Zustand)

### What is state?

"State" is data that can change and affects what the UI looks like. Examples:
- Is the user logged in? (authStore)
- What souls do they have? (soulStore)
- What messages are in the current conversation? (conversationStore)

### `authStore` — `apps/web/src/store/authStore.ts`

```typescript
// What it stores:
{
  user: User | null,          // The logged-in user's info
  accessToken: string | null, // JWT access token
  isAuthenticated: boolean,   // Quick check for route guards
}

// Actions:
login(email, password)        // POST /auth/login
register(email, password, fullName)  // POST /auth/register
logout()                      // POST /auth/logout + clears store
setAccessToken(token)         // Called by the API interceptor after token refresh
```

**Persistence:** `authStore` is persisted to `localStorage` via the `persist` middleware. This means if you close and reopen the browser, you stay logged in.

### `soulStore` — `apps/web/src/store/soulStore.ts`

```typescript
{
  souls: Soul[],              // All souls belonging to the user
  activeSoul: Soul | null,    // Currently selected soul (for detail view)
  isLoading: boolean,
}

// Actions:
fetchSouls()                  // GET /souls
fetchSoul(id)                 // GET /souls/:id
createSoul(data)              // POST /souls
setActiveSoul(soul)           // Sets active soul without API call
```

### `conversationStore` — `apps/web/src/store/conversationStore.ts`

```typescript
{
  conversations: Conversation[],
  activeConversation: Conversation | null,
  messages: Message[],
  isConnected: boolean,       // WebSocket connection status
}

// Actions:
startConversation(soulId, mode) // POST /conversations
loadMessages(conversationId)    // GET /conversations/:id/messages
addMessage(message)             // Called when WS receives a message
endConversation(id)             // PATCH /conversations/:id
```

---

## API Service — `apps/web/src/services/api.ts`

All HTTP requests go through this Axios instance. It has two interceptors:

### Request interceptor
Automatically attaches the JWT to every request:
```typescript
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})
```

You never need to manually add `Authorization: Bearer ...` to any request.

### Response interceptor (auto token refresh)
```typescript
api.interceptors.response.use(
  (res) => res,  // success: just return it
  async (error) => {
    if (error.response?.status === 401 && !original._retry) {
      // Access token expired! Get a new one:
      const { data } = await axios.post('/api/v1/auth/refresh')
      useAuthStore.getState().setAccessToken(data.accessToken)
      // Retry the original request with the new token:
      return api(original)
    }
  }
)
```

This means: if you're using the app and your 15-minute access token expires, you'll never know. The app silently refreshes it and continues.

---

## Pages

### `LandingPage` — `/`

The public home page. Features:
- Hero section with tagline
- "How it works" section (3 steps)
- Important AI disclosure notice at the bottom
- Links to Login and Register

Design philosophy: warm, reassuring, dark background. Not clinical or corporate.

---

### `LoginPage` & `RegisterPage` — `/login`, `/register`

Standard auth forms. Features:
- Client-side validation (password length, email format)
- Shows error messages from the server
- `isLoading` state disables the submit button during the request
- Automatically redirect to `/app` on success

---

### `DashboardPage` — `/app`

The main screen after login. Shows:
- Greeting: "Welcome back, [name]"
- Grid of `SoulCard` components
- Empty state if no souls: encourages creating the first one

```typescript
// Fetches souls when the page loads
useEffect(() => {
  fetchSouls()
}, [fetchSouls])
```

---

### `SoulCard` — component

```
┌────────────────────────────────────┐
│  👤  Dad                           │
│      parent                        │
│      [ready] ← status badge        │
│                                    │
│  Soul readiness    80%             │
│  ████████████░░░░░░                │
│                                    │
│  [Begin conversation]              │
└────────────────────────────────────┘
```

- Avatar or initial letter
- Relationship label
- Status badge (color-coded: yellow=building, blue=processing, green=ready)
- Progress bar showing readiness score
- "Begin conversation" button (disabled if soul is not `ready`)

---

### `SoulCreatePage` — `/app/souls/new`

A multi-step wizard with 4 steps. The parent component manages which step is shown:

```typescript
// SoulCreatePage.tsx
const [step, setStep] = useState(0)  // 0, 1, 2, 3

// Step indicator shows:  1 → 2 → 3 → 4
//                   Basic  Voice  Memories  Consent
```

**Step 1 — Basic Info** (`Step1BasicInfo.tsx`):
- Name (how they called them)
- Relationship (dropdown)
- Birth date + death date (optional)
- Bio text area

On submit: calls `POST /souls` → creates the soul → sets `createdSoul` state → advances to Step 2

**Step 2 — Voice Upload** (`Step2VoiceUpload.tsx`):
- Explains why voice matters
- Upload area for audio files
- "Skip for now" button — voice can be added later

**Step 3 — Memories Upload** (`Step3MemoriesUpload.tsx`):
- Visual cards for each memory type (texts, emails, letters, photos, documents)
- Each has an "Upload" button
- Can upload multiple types

**Step 4 — Consent Verification** (`Step4ConsentVerification.tsx`):
- Cannot be skipped
- 3 checkboxes (must all be checked)
- Name input field
- Relationship field
- Submits 3 consent records to the backend
- Privacy note explaining data usage

---

### `ConversationPage` — `/app/souls/:soulId/conversation`

The main conversation interface. The most important page in the app.

```
┌─────────────────────────────────────────────────────────┐
│ ⚠️ This is an AI simulation — not a real person.        │ ← Always visible
│    EchoSoul uses AI. Grief resources →                  │
├─────────────────────────────────────────────────────────┤
│ ← D Dad                                                 │ ← Header
│   parent                                                │
├─────────────────────────────────────────────────────────┤
│                                                         │
│         ┌───────────────────────────────────────┐       │
│         │ I miss you so much.     USER MESSAGE  │       │
│         └───────────────────────────────────────┘       │
│ ┌──────────────────────────────────────┐                │
│ │ SOUL RESPONSE I miss you too,        │                │
│ │ sweetheart...                        │                │
│ └──────────────────────────────────────┘                │
│                                                         │
│         ┌───────────────────────────────┐               │
│         │  ●  ●  ●  (typing...)         │               │ ← Typing indicator
│         └───────────────────────────────┘               │
│                                                         │
├─────────────────────────────────────────────────────────┤
│ [Message Dad...]                          [Send]        │ ← Input
└─────────────────────────────────────────────────────────┘
```

**AI Disclosure Banner** (the amber bar at the top):
- ALWAYS visible
- Cannot be dismissed
- Links to the Wellbeing page
- Required for ethical reasons

**Conversation setup (on mount):**
```typescript
useEffect(() => {
  const init = async () => {
    // 1. Start a new conversation session via REST API
    const conv = await startConversation(soulId)

    // 2. Connect to WebSocket
    connectSocket()
    const socket = getSocket()

    // 3. Join the conversation room
    socket.emit('conversation:join', { conversationId: conv.id })

    // 4. Listen for soul messages
    socket.on('conversation:message', (data) => { addMessage(data) })
    socket.on('conversation:typing', () => setIsTyping(true))
  }
  init()

  return () => { disconnectSocket() }  // cleanup when leaving the page
}, [soulId])
```

**Sending a message:**
```typescript
const sendMessage = () => {
  // 1. Show message immediately in UI (optimistic update)
  addMessage({ role: 'user', text: input, ... })

  // 2. Send via WebSocket
  socket.emit('conversation:message', { text: input })

  setInput('')
}
```

**Auto-scroll:**
```typescript
// Every time messages change, scroll to the bottom
useEffect(() => {
  messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
}, [messages, isTyping])
```

---

### `WellbeingPage` — `/app/wellbeing`

Shows:
- Today's usage statistics (minutes used, conversations count)
- Visual progress bar showing daily limit
- Gentle reminder about professional support
- List of grief resources (from the API)
- Crisis line information (hardcoded for reliability — not database-dependent)

---

## Component Breakdown

### `AppShell` — `components/layout/AppShell.tsx`

The persistent layout for all `/app` routes:
```
┌──────────────┬───────────────────────────────┐
│   SIDEBAR    │   MAIN CONTENT                │
│              │   (Outlet renders here)       │
│ EchoSoul     │                               │
│              │                               │
│ My Souls     │                               │
│ + Add Soul   │                               │
│ Wellbeing    │                               │
│              │                               │
│ user@email   │                               │
│ Sign out     │                               │
└──────────────┴───────────────────────────────┘
```

The `<Outlet />` from React Router renders the current page's content.

---

## CSS Design System

We use Tailwind with custom colors in `tailwind.config.js`:

### Colors
- **Soul purple** (`soul-*`): The brand color, used for buttons, active states, highlights
  - `soul-600` = main button color
  - `soul-300` = logo/accent text
- **Warm gray** (`warmGray-*`): Background, text, borders
  - `warmGray-900` = sidebar background
  - `warmGray-50` = page background

### Custom utility classes (in `index.css`):
```css
.btn-primary   → purple button (disabled state handled)
.btn-secondary → gray button
.input-field   → styled text input with focus ring
.card          → white rounded box with shadow
```

---

## Key Patterns

### Loading States
```typescript
const [isLoading, setIsLoading] = useState(false)

const handleSubmit = async () => {
  setIsLoading(true)
  try {
    await someApiCall()
  } finally {
    setIsLoading(false)  // always reset, even if error
  }
}

// In the button:
<button disabled={isLoading}>
  {isLoading ? 'Loading...' : 'Submit'}
</button>
```

### Error Display
```typescript
const [error, setError] = useState('')

// On error:
setError(err.response?.data?.error?.message ?? 'Something went wrong')

// In the JSX:
{error && <div className="bg-red-50 ...">{error}</div>}
```

### Optimistic UI (Conversation)
When the user sends a message, we add it to the UI immediately (optimistic update) without waiting for the server. This makes the app feel instant. If the server rejects it, we'd remove it (not implemented yet for simplicity).
