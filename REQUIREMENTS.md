# Professor Bingo — Requirements

## Overview

A multiplayer bingo web app where players join game sessions and mark off phrases said by a professor. Designed to be lightweight, deployable on free-tier hosting, and playable without user registration.

---

## Tech Stack

| Layer | Choice | Reason |
|---|---|---|
| Frontend | React + Vite | Fast builds, great DX, easy Netlify deploy |
| Styling | Tailwind CSS | Utility-first, no runtime overhead |
| Backend / DB | Supabase | Realtime, Auth, Storage, PostgreSQL — all on free tier |
| Hosting | Netlify | Zero-config deploys from Git, free tier sufficient |

---

## Core Concepts

- **Phrase Bank** — A predefined list of phrases attributed to the professor, managed in the database.
- **Session** — A game instance created by a host. Players join via a shareable link/code.
- **Card** — A 5×5 bingo grid assigned to each player upon joining a session. The centre square is a free space.
- **Mark** — A player action indicating they heard a phrase.
- **Validation** — A community-driven check: a phrase is considered "confirmed" when a majority of players in the session who have that phrase on their card have marked it.

---

## Features

### 1. Sessions

- A host can create a new session, generating a unique join code (e.g. `PROF-4821`).
- Players join via URL (`/session/:code`) or by entering the code manually.
- Sessions are persistent but can be marked as closed by the host.
- All state (marks, scores) is synced in real time across all connected players.

### 2. Player Profiles

- Players do **not** need to register or log in.
- On first visit, an anonymous Supabase Auth session is created automatically.
- Players can set a **display name** and upload a **profile photo** (stored in Supabase Storage).
- Profile data persists across sessions via the anonymous auth identity (stored in `localStorage`).

### 3. Bingo Cards

- Each player receives a unique, randomly shuffled 5×5 card when joining a session.
- The centre square (row 3, col 3) is always a free space — pre-marked.
- Cards are generated on the client and persisted to the database on join.
- Two players in the same session will never have identical cards.

### 4. Marking Phrases

- Players tap/click a cell to mark it as heard.
- Marks are saved to the database and reflected immediately in the player's card.
- Players can unmark a cell if marked by mistake.

### 5. Scoring System

| Event | Points |
|---|---|
| Marking a cell (confirmed phrase) | +1 |
| Completing a row, column, or diagonal | +3 |
| Completing the full card (blackout) | +5 (bonus, on top of row completions) |

- Scores are computed server-side (via Supabase database functions or edge functions) to prevent tampering.
- A leaderboard is shown within the session, updating in real time.

### 6. Phrase Validation

- When a player marks a phrase, it enters a **pending** state if not yet validated.
- A phrase is **confirmed** for a session when ≥ 50% of players who have that phrase on their card have marked it.
- Confirmed phrases are highlighted differently from pending marks on all cards.
- Points for a mark are only awarded (or locked in) once the phrase is confirmed.
- Players see a subtle indicator showing how many others have also marked a given phrase.

---

## Data Model (simplified)

```
phrases         id, text, created_at
sessions        id, code, host_id, status, created_at
players         id (anon auth uid), session_id, display_name, avatar_url, score
cards           id, player_id, session_id, layout (jsonb — ordered array of phrase ids)
marks           id, player_id, session_id, phrase_id, status (pending | confirmed)
```

---

## User Flows

### Host
1. Opens app → clicks "Create Session"
2. Shares join code or link with players
3. (Future) Can manage the phrase bank and close the session

### Player
1. Visits join link or enters code
2. Sets display name + optional photo
3. Receives unique bingo card
4. Marks phrases as the class progresses
5. Sees score update as phrases are confirmed by peers

---

## Out of Scope (v1)

- Admin panel for managing the phrase bank (phrases seeded via SQL migration)
- Email / social login
- Push notifications
- Mobile app (responsive web only)
- Multiple concurrent phrase banks (one global bank per deployment)
