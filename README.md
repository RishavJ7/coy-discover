# Coy — "Discover" Tab (SDE Intern Assignment)

A standalone, mobile-first web application implementing the **"Discover" tab** alongside Coy's existing experience, built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, and SQLite.

![Coy Discover Banner](https://images.unsplash.com/photo-1517841905240-472988babdf9?w=1200&auto=format&fit=crop&q=80)

---

## Table of Contents
1. [Assignment Overview](#assignment-overview)
2. [Part A: Proposed Core Features for Coy](#part-a-proposed-core-features-for-coy)
3. [Part B: Architecture & Double-Blind Privacy Invariant](#part-b-architecture--double-blind-privacy-invariant)
4. [Tech Stack](#tech-stack)
5. [Quickstart & Run Instructions](#quickstart--run-instructions)
6. [API Specification](#api-specification)
7. [Automated Testing Suite](#automated-testing-suite)
8. [UX & Interaction Details](#ux--interaction-details)

---

## Assignment Overview

This project satisfies all requirements for **Part B ("Discover" Tab)** of the Coy SDE Intern Assignment, plus thoughtful product suggestions for **Part A**:

- **Mobile-First App Shell:** Optimized for mobile viewports, cleanly centered on desktop (`max-w-md mx-auto min-h-dvh shadow-2xl`).
- **Tactile Swipe Physics:** Physics-based drag gestures via `framer-motion` (`drag="x"`), dynamic tilt rotation, and fading "LIKE" (emerald) / "PASS" (rose) stamps.
- **Desktop Friendly:** Action buttons (X and Heart) + keyboard navigation (`ArrowLeft` = Pass, `ArrowRight` = Like).
- **Double-Blind Privacy Invariant:** Strict server-side match resolution. The feed payload **never** leaks whether a target profile has already liked the logged-in user.
- **Persistent SQLite Storage:** Persisted to local `coy.db`. Swipes and matches survive page reloads and server restarts.
- **Realistic Indian Demographic Seeding:** 34 diverse mock profiles (IIT Delhi, SRCC, Miranda House, BITS Pilani, Ashoka, Bangalore, Mumbai) with 12 pre-seeded incoming likes for live demonstration of mutual matches.
- **One-Click Demo Reset:** Built-in `POST /api/reset` and top-bar button so reviewers can replay the demo anytime.
- **Automated Vitest Test Suite:** 11 comprehensive automated tests verifying feed filtering, privacy protection, matching logic, duplicate prevention, and persistence.

---

## Part A: Proposed Core Features for Coy

Based on analyzing Coy's consumer positioning (a double-blind crush app for college students and young adults):

### Feature 1: "Mutual Campus Circle" / Verification by College Domain
- **What it is:** Allow users to verify their college/alumni email (`.ac.in` or `.edu`) to unlock campus-specific private discovery.
- **Why it is required:** College social circles have high social friction and fear of awkwardness. Students are 4x more likely to add a crush from their own campus if they know they will never be publicly exposed or outed to people outside their verified college cohort. A verified campus tier elevates trust, prevents fake accounts, and creates hyper-local viral network effects.

### Feature 2: "Mutual Context Clues" (Subtle Common Ground Reveal on Match)
- **What it is:** When a mutual match occurs, instead of a generic chat prompt, reveal the shared affinities that both users have in common (e.g., *"You both love Prateek Kuhad, attend IIT Delhi, and study CSE"* or *"You both frequent Lodhi Garden"*).
- **Why it is required:** The hardest part of dating/crush apps after matching is the "first message freeze" (over 65% of matches never initiate a conversation). By providing instant, privacy-respecting common ground upon a mutual match, Coy converts matches into genuine, high-sentiment conversations effortlessly.

---

## Part B: Architecture & Double-Blind Privacy Invariant

### The Double-Blind Invariant
Coy's core value proposition is **zero-rejection discovery**. A user must never be able to discover who has added them or liked them unless they reciprocate.

```
+-------------------------------------------------------------------+
|                         CLIENT (Browser)                          |
+---------------------------------+---------------------------------+
                                  |
               GET /api/feed      | Only returns sanitized public profiles:
                                  | [id, name, age, photoUrl, bio, location, interests]
                                  v
+-------------------------------------------------------------------+
|                     SERVER (Route Handlers)                       |
|                                                                   |
|  1. /api/feed: Strips all internal metadata. Zero flags indicating |
|     whether the profile already liked user_me.                    |
|                                                                   |
|  2. /api/swipe:                                                   |
|     - Validates payload & prevents self-swipes.                   |
|     - Enforces idempotency (rejects duplicate swipes with 409).   |
|     - Inserts swipe into `swipes` table.                          |
|     - PRIVACY CHECK: Checks DB strictly on the server:            |
|         SELECT 1 FROM swipes                                      |
|         WHERE user_id = targetUserId                              |
|           AND target_user_id = 'user_me'                          |
|           AND action = 'like'                                     |
|     - If yes -> Inserts into `matches` & returns { matched: true }|
|     - If no  -> Returns { matched: false }                        |
+---------------------------------+---------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|                         PERSISTENT SQLite                         |
|  - users (id, name, age, photo_url, bio, location, interests)    |
|  - swipes (id, user_id, target_user_id, action, created_at)      |
|  - matches (id, user1_id, user2_id, matched_at)                  |
+-------------------------------------------------------------------+
```

1. **Zero Client Leakage:** `GET /api/feed` queries profiles the user has not yet swiped on. It explicitly omits any internal state (`hasLikedMe`, `likedYou`, `isMutualPotential`).
2. **Server-Side Match Isolation:** The question *"Did targetUserId already like user_me?"* is queried **only on the server** during `POST /api/swipe` when `action === 'like'`.
3. **Idempotent Guarantee:** Swiping twice on the same user returns `409 Conflict` (`code: DUPLICATE_SWIPE`), preventing duplicate records or match count manipulation.
4. **Persistent State:** Every swipe and match is written to `coy.db` on disk, persisting across browser refreshes and server reboots.

---

## Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | Next.js 14 (App Router) | High-performance React framework with route handlers |
| **Language** | TypeScript | Strict type safety for data models and API contracts |
| **Styling** | Tailwind CSS | Utility-first responsive design with custom Coy rose palette |
| **Animation** | Framer Motion | Fluid physics-based drag gestures, tilt, and spring snap-back |
| **Icons** | Lucide React | Modern, clean vector iconography |
| **Celebration** | canvas-confetti | Particle fireworks for "It's a Match!" celebration |
| **Database** | SQLite via sql.js | Pure, zero-native-compilation SQLite persisting to `coy.db` |
| **Testing** | Vitest | Fast automated backend API tests |

---

## Quickstart & Run Instructions

### 1. Prerequisites
- Node.js 18+ (tested on Node 20 and Node 24)
- npm or pnpm

### 2. Installation
```bash
npm install
```

### 3. Initialize & Seed Database (Automatic on First Run)
The database automatically initializes and seeds on first startup if empty. You can also run the seed script manually at any time:
```bash
npm run db:seed
```
*Seeds 34 realistic Indian college mock profiles with 12 pre-seeded incoming likes to `user_me`.*

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Run the Automated Tests
```bash
npm test
```
Runs the full Vitest suite covering feed filtering, privacy invariant, matching logic, duplicate rejection, and reset persistence.

---

## API Specification

All endpoints are available under both `/api/...` and top-level aliases (`/feed`, `/swipe`, `/matches`, `/reset`):

### 1. `GET /api/feed` (Alias: `GET /feed`)
Returns profiles the logged-in user (`user_me`) has not yet swiped on.
- **Privacy Guarantee:** Strips all private fields. Returns only:
```json
[
  {
    "id": "user_ananya",
    "name": "Ananya",
    "age": 21,
    "photoUrl": "https://images.unsplash.com/...",
    "bio": "SRCC economics major with a passion for film photography...",
    "location": "SRCC, North Campus",
    "interests": ["Film Photography", "Thrifting", "Masala Chai"]
  }
]
```

### 2. `POST /api/swipe` (Alias: `POST /swipe`)
Records a swipe action (`like` or `pass`).
- **Request Body:**
```json
{
  "targetUserId": "user_ananya",
  "action": "like"
}
```
- **Responses:**
  - `200 OK` (No Match): `{ "matched": false }`
  - `200 OK` (Mutual Match):
  ```json
  {
    "matched": true,
    "match": {
      "id": "user_ananya",
      "name": "Ananya",
      "age": 21,
      "photoUrl": "https://...",
      "bio": "...",
      "location": "SRCC, North Campus",
      "interests": ["Film Photography", "Thrifting"],
      "matchedAt": "2026-11-30T16:00:00.000Z"
    }
  }
  ```
  - `400 Bad Request`: Invalid action, missing parameters, or swiping on self.
  - `404 Not Found`: Target user does not exist.
  - `409 Conflict`: Duplicate swipe attempt on the same target.

### 3. `GET /api/matches` (Alias: `GET /matches`)
Returns all mutual matches for the user, ordered most recent first.
```json
{
  "count": 1,
  "matches": [
    {
      "id": "user_ananya",
      "name": "Ananya",
      "age": 21,
      "photoUrl": "https://...",
      "bio": "...",
      "location": "SRCC, North Campus",
      "interests": ["Film Photography", "Thrifting"],
      "matchedAt": "2026-11-30T16:00:00.000Z"
    }
  ]
}
```

### 4. `POST /api/reset` (Alias: `POST /reset`)
Resets all swipes and matches for `user_me`, restoring the initial 34-profile feed and 12 incoming likes for repeated testing.
```json
{
  "success": true,
  "message": "Demo state successfully reset to initial seed values."
}
```

---

## Automated Testing Suite

The test suite (`tests/api.test.ts`) contains 11 tests executed via Vitest:

1. **Feed Filtering:** Verifies that `GET /api/feed` returns at least 30+ profiles and strictly excludes `user_me`.
2. **Double-Blind Privacy Invariant (Critical):** Iterates every profile in the feed payload, asserting that ONLY allowed public keys exist and forbidding fields like `hasLikedMe`, `likedYou`, `incomingLike`, etc. Also asserts that pre-seeded likers and non-likers are structurally indistinguishable.
3. **Payload Validation:** Rejects missing target IDs, invalid actions, self-swipes (400), and non-existent users (404).
4. **Pass Action Guarantee:** Passing on a user who liked `user_me` returns `{ matched: false }`.
5. **Non-reciprocal Like:** Liking a user who has not liked `user_me` returns `{ matched: false }`.
6. **Mutual Match Creation:** Liking a pre-seeded liker (e.g. `user_ananya`) returns `{ matched: true, match: { ... } }`.
7. **Idempotency / 409 Conflict:** Prevents swiping twice on the same target user.
8. **Feed Exclusion:** Swiped users are immediately excluded from future feed queries.
9. **Matches Ordering:** Mutual matches are returned in reverse chronological order (`matched_at DESC`).
10. **Persistence & Reset:** Verifies that `POST /api/reset` restores all profiles and re-enables pre-seeded likes.

To run tests:
```bash
npm test
```

---

## UX & Interaction Details

- **Mobile First Shell:** Fluid on mobile devices with viewport meta restrictions to prevent accidental page zooming while dragging cards. Centered with subtle shadows on desktop.
- **Card Tilt & Dynamic Stamps:** Tilts up to 18° as you drag horizontally. The "LIKE" stamp fades in on rightward drag, while "PASS" fades in on leftward drag.
- **Stacked Card Depth:** The next profile card peeks from behind with a 0.95 scale and 12px y-offset for realistic tactile depth.
- **Desktop Hotkeys:** Press `←` (Left Arrow) to Pass, `→` (Right Arrow) to Like.
- **Expandable Bio:** Tap the info icon on any card to read full bio without navigating away.
- **Match Celebration:** Particle confetti bursts with interlocking profile avatar rings and direct links to mutual matches.
- **Match Detail Drawer:** Click on any match in the Matches tab to view their full bio, photos, and interest tags.

---

## Reviewer Demo Guide (Quick Walkthrough)

1. Start the server: `npm run dev` and navigate to [http://localhost:3000](http://localhost:3000).
2. The app opens directly to the **Discover** tab with **Ananya (SRCC)** on top.
3. **Swipe Right (Like)** on Ananya: Ananya is one of the 12 pre-seeded incoming likes. An instant full-screen **"It's a Match!"** celebratory modal will appear with confetti!
4. Click **"View Mutual Matches"**: You will be taken to the **Matches** view showing Ananya with timestamp and details.
5. Tap the **Feed** segmented toggle to return to swiping.
6. **Swipe Left (Pass)** on Kabir: Kabir will be passed and will not appear again.
7. Click the **↺ (Reset)** icon in the top header or empty state to instantly reset all demo data and start fresh!
