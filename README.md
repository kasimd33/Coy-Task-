# Coy — Discover

A production-grade, mobile-first **swipe-to-match discovery experience** built with Next.js 14 (App Router), TypeScript, Tailwind CSS, and Framer Motion.

Coy ships with two tabs:

- **Home** — the user's own profile card (photo, bio, interests) with live activity stats (likes sent, passes, matches) and a Discover CTA.
- **Discover** — the core feature: a physics-based swipe deck, a strict mutual-only matching engine, a match celebration modal, and a Matches list with profile detail sheets.

Anyone can clone the repo and run it immediately — **no database setup required**. Data persists to a local JSON file that is auto-seeded on first run.

---

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The database (`data/db.json`) is created and seeded automatically on the first API request.

> **Desktop tip:** on wide screens the app renders inside a centered phone-shaped frame (`max-w-[430px]`); on real mobile viewports it expands full-bleed. Use your browser dev-tools device toolbar for the best preview.

---

## Tech Stack

| Layer      | Choice                                             |
| ---------- | -------------------------------------------------- |
| Framework  | Next.js 14 (App Router) + TypeScript               |
| Styling    | Tailwind CSS                                       |
| Animation  | Framer Motion (drag physics, springs, gestures)    |
| Icons      | Lucide React                                       |
| Persistence| Local JSON file (`data/db.json`), atomic writes    |

---

## Architecture

```
app/
  api/
    feed/route.ts     GET  — unseen profiles (privacy-sanitized)
    swipe/route.ts    POST — record swipe, resolve mutual match
    matches/route.ts  GET  — mutual matches, newest first
    reset/route.ts    POST — restore seed state (demo utility)
    me/route.ts       GET  — the hardcoded logged-in user + swipe stats
  layout.tsx          Root layout + Outfit font
  page.tsx            App shell: tabs, phone frame, badge state
  globals.css
components/
  TabBar.tsx          Bottom tab bar, active pill, match badge
  HomeView.tsx        Profile page with activity stats + Discover CTA
  DiscoverView.tsx    Sub-nav (Swipe Deck / Matches) + overlays
  SwipeDeck.tsx       Feed state, swipe orchestration, race guards
  SwipeCard.tsx       Drag gesture, tilt, LIKE/NOPE stamps
  MatchModal.tsx      "It's a Match!" celebration overlay
  ChatDrawer.tsx      Mock chat bottom sheet
  MatchesList.tsx     Matches grid
  ProfileSheet.tsx    Matched-profile detail sheet
  EmptyDeck.tsx       "All caught up" state + reset
  Avatar.tsx          Image with fallback handling
lib/
  db.ts               Atomic read/write repository over data/db.json
  seed.ts             Deterministic seed: 32 profiles, 12 secret admirers
  types.ts            Shared types + profile sanitizer
  format.ts           Relative-time helper
data/
  db.json             Created at first run (gitignored)
```

### Persistence layer

`lib/db.ts` is the only code that touches the filesystem:

- `readDb()` — reads and parses `data/db.json`, auto-seeding it if missing.
- `writeDb()` — writes to `db.json.tmp` first, then renames over the target (**atomic write**: a crash mid-write can never corrupt the database).
- `resetDb()` — restores the pristine seed state.

All state survives page reloads and server restarts. `data/db.json` is gitignored; deleting it re-seeds the app.

---

## API Documentation

All endpoints are App Router Route Handlers under `/api`.

### `GET /api/feed`

Returns every profile the current user has **not** swiped on yet, with sensitive fields stripped.

```json
{
  "feed": [
    {
      "id": "p01",
      "name": "Maya",
      "age": 23,
      "photo": "https://images.unsplash.com/…",
      "bio": "Matcha enthusiast who will absolutely judge your playlist…",
      "affiliation": "NYU '26",
      "interests": ["Matcha", "Vinyl", "Film Photography", "Cats"]
    }
  ]
}
```

> 🔒 **Privacy guarantee:** the server-side `hasLikedCurrentUser` flag is removed by `sanitizeProfile()` before serialization. The client can never discover who has liked them — not from the feed, not from matches, not from any payload — until a mutual like is confirmed by `POST /api/swipe`.

### `POST /api/swipe`

Body:

```json
{ "targetId": "p01", "action": "like" }   // action: 'like' | 'pass'
```

Behavior:

1. Persists the swipe **immediately** (the profile will never reappear on reload).
2. If `action === 'like'` **and** the target's server-side `hasLikedCurrentUser` is `true`, records a match and responds:

```json
{ "matched": true, "profile": { "id": "p01", "name": "Maya", "…": "…" } }
```

3. Otherwise: `{ "matched": false }`.
4. Duplicate swipes on the same target are idempotent no-ops (`{ "matched": false, "duplicate": true }`).

Error responses: `400` (missing/invalid fields), `404` (unknown profile), `500`.

### `GET /api/matches`

All mutual matches joined with sanitized profiles, newest first:

```json
{
  "matches": [
    { "id": "p01", "name": "Maya", "matchedAt": "2026-11-27T12:00:00.000Z", "…": "…" }
  ]
}
```

### `POST /api/reset`

Demo/testing utility. Restores swipes and matches to the initial seed state:

```json
{ "ok": true, "profiles": 32, "swipes": 0, "matches": 0 }
```

### `GET /api/me`

The hardcoded logged-in user (`user_0`, "Alex, 24") plus a summary of their swipe activity:

```json
{
  "currentUser": { "id": "user_0", "name": "Alex", "…": "…" },
  "stats": { "likes": 0, "passes": 0, "matches": 0 }
}
```

---

## Seed Data

`lib/seed.ts` generates a deterministic dataset on first run:

- **1 current user** — Alex, 24 (NYU '26).
- **32 diverse profiles** — realistic names, ages 20–29, high-resolution Unsplash portraits (with automatic placeholder fallback if offline), punchy bios, college/city affiliations, and 4 interest tags each.
- **12 "secret admirers"** — twelve of the 32 profiles have already liked the current user. Their right-swipe is stored **strictly server-side**; the only way to discover it is to like them back and trigger a match.

To re-seed from scratch: delete `data/db.json`, or use the subtle **reset** control in the Discover header / the **Reset Demo Deck** button in the empty state.

---

## Swipe Experience

- **Card stack:** top card at full size, next cards scaled (`0.95`, `y: 10`) behind it for depth.
- **Drag:** horizontal-only drag with dynamic tilt (rotation mapped to the `x` offset) and spring snap-back below the ±100px threshold.
- **Stamps:** a green **LIKE** stamp fades in on the top-left while dragging right; a coral **NOPE** stamp on the top-right while dragging left — opacity proportional to drag distance.
- **Buttons:** circular Pass (X) and Like (Heart) buttons trigger the exact same fling animation and API call as dragging.
- **Keyboard:** on desktop, `←` passes and `→` likes the top card.
- **Race-condition safety:** buttons and dragging are locked while the top card is mid-flight; the server additionally treats duplicate swipes as idempotent no-ops.
- **Match flow:** a `matched: true` response triggers the celebration overlay with confetti physics, side-by-side avatars, a mock chat drawer ("Send a Message"), and "Keep Swiping."

---

## Scripts

| Command         | Description                     |
| --------------- | ------------------------------- |
| `npm run dev`   | Start the dev server            |
| `npm run build` | Production build                |
| `npm start`     | Run the production server       |
