# GEMINI.md — Agent Instructions for Professor Bingo

---

## Project Overview

A real-time multiplayer bingo web app. Players join sessions and mark off professor phrases on unique randomised cards. No registration required. See `REQUIREMENTS.md` for full product spec.

---

## Stack

| Layer | Tool |
|---|---|
| Framework | React 18 + Vite |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS v3 |
| Backend | Supabase (DB + Realtime + Auth + Storage) |
| Hosting | Netlify (static deploy of `dist/`) |

---

## Project Structure

```
/
├── public/
├── src/
│   ├── components/       # Reusable UI components
│   ├── pages/            # Route-level components (Home, Session, Join)
│   ├── hooks/            # Custom React hooks (useSession, useCard, usePlayer, useRealtime)
│   ├── lib/
│   │   └── supabase.ts   # Supabase client singleton
│   ├── types/            # TypeScript interfaces matching DB schema
│   ├── utils/            # Pure helpers (card generation, score calculation)
│   └── main.tsx
├── supabase/
│   ├── migrations/       # SQL migration files (one per schema change)
│   └── seed.sql          # Phrase bank seed data
├── REQUIREMENTS.md
├── CLAUDE.md
├── .env.example
└── netlify.toml
```

---

## Environment Variables

Never hardcode secrets. Always read from environment:

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

Provide an `.env.example` with empty values. The actual `.env.local` is gitignored.

---

## Supabase Conventions

- Use **anonymous auth** (`supabase.auth.signInAnonymously()`) on first app load. Persist the session via Supabase's built-in localStorage handling.
- All DB access goes through the Supabase JS client — no direct SQL from the frontend except via RPC calls.
- Enable **Row Level Security (RLS)** on all tables. Write explicit policies.
- Use **Realtime** subscriptions for: `marks` table (phrase confirmations), `players` table (score + leaderboard), `sessions` table (status changes).
- Store migrations in `supabase/migrations/` with timestamp prefix: `20240101000000_init.sql`.

### Key Tables

```sql
phrases (id uuid, text text, created_at timestamptz)
sessions (id uuid, code text unique, host_id uuid, status text, created_at timestamptz)
players (id uuid references auth.users, session_id uuid, display_name text, avatar_url text, score int default 0)
cards (id uuid, player_id uuid, session_id uuid, layout uuid[]) -- layout: ordered 25 phrase ids
marks (id uuid, player_id uuid, session_id uuid, phrase_id uuid, status text default 'pending')
```

---

## Card Generation

- Generate cards client-side in `src/utils/generateCard.ts`.
- Shuffle the phrase bank, pick 24, insert `null` at index 12 (free space).
- Persist the generated layout to the `cards` table immediately on session join.

---

## Scoring Rules

Implement in `src/utils/scoring.ts` (pure functions, fully testable):

```
+1  per confirmed mark
+3  per completed line (row, column, or diagonal) — each line only counted once
+5  bonus when all 25 cells are filled (blackout)
```

Score is recalculated and written to `players.score` via a Supabase Edge Function or database trigger whenever a mark is confirmed. Do not trust client-submitted score values.

---

## Phrase Validation Logic

- When a player marks a phrase → insert `marks` row with `status = 'pending'`.
- A Supabase database function `confirm_phrase(session_id, phrase_id)` checks:
  - Count of players in session who have that phrase on their card
  - Count of `pending` or `confirmed` marks for that phrase in that session
  - If marked_count / eligible_count >= 0.5 → update all matching marks to `confirmed`
- Trigger this function via a database trigger on `marks` INSERT.

---

## Component Conventions

- One component per file. File name = component name (PascalCase).
- Co-locate component-specific styles with the component if needed.
- Use custom hooks to encapsulate Supabase logic — keep components free of direct Supabase calls.
- Example hooks to implement:
  - `usePlayer()` — current anon user, display name, avatar
  - `useSession(code)` — session data + realtime subscription
  - `useCard(sessionId)` — player's card layout
  - `useMarks(sessionId)` — marks + confirmation status
  - `useLeaderboard(sessionId)` — sorted players list, realtime

---

## Routing

Use `react-router-dom` v6:

```
/             → Home (create or join session)
/join/:code   → Join flow (set name/photo, then enter session)
/session/:code → Active game view
```

---

## Netlify Config

`netlify.toml` must include SPA redirect:

```toml
[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

---

## Code Quality

- TypeScript strict mode — no `any`, no untyped props.
- All async functions handle errors explicitly (try/catch or `.catch()`).
- No `console.log` in committed code — use a `logger` util that's a no-op in production.
- Keep components under 150 lines. Extract logic to hooks, extract UI to sub-components.

---

## Running Locally

```bash
npm install
npx supabase start          # starts local Supabase stack (Docker required)
npx supabase db reset       # applies migrations + seed
npm run dev                 # starts Vite dev server
```

---

## What to Build First (suggested order)

1. Supabase schema + RLS policies + seed phrases (`supabase/migrations/`)
2. Supabase client setup + anon auth (`src/lib/supabase.ts`)
3. Session creation + join flow (pages + hooks)
4. Card generation + display (utils + BingoCard component)
5. Mark interaction + optimistic UI
6. Realtime subscriptions (marks, leaderboard)
7. Phrase validation trigger + scoring function
8. Player profile (name + avatar upload)
9. Netlify deploy config + environment setup
