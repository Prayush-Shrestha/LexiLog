# LexiLog — Physical English Diary & Daily Progress Tracker

**LexiLog** is a full-stack interactive English journaling and daily writing coach styled as a realistic **spiral-bound physical notebook**. It starts closed on your desk with a textured hardcover, elastic band, and hanging streak tag, then opens with a smooth 3D cover-flip animation into a two-page ruled spread with handwritten ink, teacher red-pen corrections, vocabulary upgrade sticky notes, and day-over-day progress tracking.

---

## Table of Contents
1. [Key Features](#key-features)
2. [How LexiLog Works (Architecture & Flow)](#how-lexilog-works-architecture--flow)
3. [Project Structure](#project-structure)
4. [Tech Stack](#tech-stack)
5. [Quick Start (How to Run Locally)](#quick-start-how-to-run-locally)
6. [Environment Variables](#environment-variables)
7. [How to Use LexiLog (Daily Workflow)](#how-to-use-lexilog-daily-workflow)
8. [Backend REST API Reference](#backend-rest-api-reference)
9. [Offline Mode & Graceful Fallbacks](#offline-mode--graceful-fallbacks)
10. [Troubleshooting](#troubleshooting)

---

## Key Features

- **Realistic Open & Close Physical Notebook:**
  - **Closed Cover View:** Compact above-the-fold hardcover with 12 left-edge metallic spiral rings, stitched title label, dark elastic closure strap, hanging streak/pages/average-score tag, 3 purpose selector cards, and an **OPEN NOTEBOOK →** button.
  - **3D Page-Flip Transition:** Opens into a two-page spread with 14 center metallic spiral rings, punched holes, inner crease shading, and layered paper-stack edges. Click **Close Notebook** (header) or **Close Cover** (top-right corner) anytime to fold it shut.
- **Two Switchable Themes:**
  - **Botanical Sage Linen (`Sage Linen 🌿`, Default):** Woven sage linen hardcover (`#7C9082`), brushed silver rings, warm cream ruled paper (`#FAF8F5`), sage-grey `34px` lines (`#D2D9D4`), red margin (`#D96B55`), and forest-sage buttons (`#4D6252`).
  - **Midnight Leather & Gold (`Midnight Leather 🌙`):** Executive dark espresso desk & leather cover (`#1C1917`), gold foil accents (`#D4AF37`), and brushed gold spiral wire rings.
- **3 Purpose Modes:**
  - **Daily Journal (`journal`):** Casual storytelling, daily routines, and natural expressive flow.
  - **Business English (`business`):** Client emails, standup updates, and executive clarity (upgrades casual verbs like `fix → resolve`, `talk about → address`, `send soon → expedite`).
  - **Academic Study (`study`):** Structured essays, arguments, and formal precision (`show → demonstrate`, `big → substantial`, `important → pivotal`).
- **Left Page (Handwritten Writing Area):**
  - Top physical bookmark tabs for **Yesterday**, **Today**, and **Tomorrow**, plus a date picker.
  - Exact `34px` ruled lines aligned with `21px` handwritten pen ink (`Patrick Hand` / `Caveat`) — toggleable with **Neat Serif** (`Lora`).
  - Live word & sentence counter, **"Need an idea?"** purpose-tailored prompt generator, **"Fill Sample Entry"** helper, and **"Check & Save Page"** CTA.
- **Right Page (Teacher's Red-Pen Review & Progress):**
  - **Yesterday vs. Today Progress Verdict:** Compares today's score (`0–100`) against your previous saved entry with side-by-side **Grammar**, **Vocabulary**, and **Fluency/Tone** progress bars.
  - **Red-Pen Corrections & Natural Rewrite:** Inline strikethrough errors with red-ink handwritten fixes, 1-line explanations, and a purpose-tailored **Natural / Executive / Academic Rewrite**.
  - **Tilted Yellow Vocabulary Sticky Note (`#FEF08A`):** Suggests 3–4 upgraded words with definitions, example sentences, and **+ Save** buttons to pin them into your Word Bank.
  - **Word Reuse Bonus:** Automatically detects when you reuse any pinned Word Bank word in a future entry, celebrates with a bonus badge, and boosts your vocabulary score.
  - **Weekly Score Trend:** Interactive SVG multi-line chart plotting Overall, Grammar, and Vocabulary scores across saved days.
- **Quick Revision Word Bank (`My Word Bank`):** Slide-over interactive flashcard deck with purpose/status filters, tap-to-flip cards, mastery tracking, and reuse counts.
- **PWA Ready:** Includes a Web App Manifest (`/manifest.webmanifest`) for standalone desktop/mobile installation.

---

## How LexiLog Works (Architecture & Flow)

```text
┌─────────────────────────────────────────────────────────────────────────┐
│                       FRONTEND (Next.js 15 :3000)                       │
│  ClosedNotebookCover ──(3D Flip)──► NotebookSpread (Left + Right Page)  │
│  • Purpose Mode, Theme, Word Bank Drawer, Saved Pages Strip             │
│  • apiClient.ts (calls FastAPI; auto-falls back to localStorage)        │
└───────────────────────────────┬─────────────────────────────────────────┘
                                │ HTTP JSON (CORS enabled)
                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                       BACKEND (FastAPI :8000)                           │
│  • POST /api/analyze   ──► gemini_analyzer.py (gemini-2.5-flash JSON)   │
│                            └─► fallback: offline_analyzer.py (Python)   │
│  • GET/POST /api/entries  ──► storage_service.py (SQLite lexilog.db)    │
│  • GET/POST/PATCH/DELETE /api/wordbank ──► SQLite lexilog.db            │
└─────────────────────────────────────────────────────────────────────────┘
```

### Step-by-Step Analysis Pipeline
1. You write an entry on the ruled left page and click **Check & Save Page**.
2. `frontend/src/lib/apiClient.ts` sends `POST http://localhost:8000/api/analyze` with `{ date, rawText, purposeMode, previousEntry, savedWords }` (plus an optional `x-gemini-api-key` header if set in the in-app **API Key** modal).
3. `backend/services/gemini_analyzer.py` checks for a valid Gemini API key:
   - **If a valid key is present:** Calls `gemini-2.5-flash` with `response_mime_type="application/json"`, prompting it specifically for your active `purposeMode`, comparing against `previousEntry`, and checking `savedWords` reuse.
   - **If no key is configured (or placeholder `your_gemini_api_key_here`) or Gemini is unreachable:** Seamlessly runs `backend/services/offline_analyzer.py` (deterministic grammar, spelling, capitalization, purpose-specific vocabulary upgrades, rewrite builder, and word-reuse detection).
4. The frontend saves the analyzed entry via `POST /api/entries` into SQLite (`backend/data/lexilog.db`) and mirrors it to `localStorage` for instant offline access.
5. If you reused any word from your Word Bank, LexiLog increments its `timesReused` counter via `PATCH /api/wordbank/{id}` and displays the **Word Reuse Bonus** banner.

---

## Project Structure

```text
lexilog/
├── .gitignore
├── README.md
├── frontend/                              # Next.js 15+ App Router (port 3000)
│   ├── .env.local                         # NEXT_PUBLIC_API_URL=http://localhost:8000
│   ├── .env.local.example
│   ├── package.json
│   ├── next.config.ts
│   └── src/
│       ├── types/journal.ts               # Shared TypeScript interfaces
│       ├── lib/
│       │   ├── apiClient.ts               # FastAPI client + localStorage fallback
│       │   ├── dateUtils.ts               # Local timezone YYYY-MM-DD helpers
│       │   ├── offlineAnalyzer.ts         # Client-side fallback if backend is stopped
│       │   └── seedData.ts                # 4-day sample entries per Purpose Mode
│       ├── app/
│       │   ├── manifest.ts                # PWA Web App Manifest
│       │   ├── layout.tsx                 # Google Fonts (Caveat, Patrick Hand, Lora, Inter)
│       │   ├── globals.css                # 3D flip CSS, Sage Linen & Midnight Leather textures, 34px rules
│       │   └── page.tsx                   # Main workspace state orchestrator
│       └── components/
│           ├── ClosedNotebookCover.tsx    # Closed hardcover with rings, elastic strap, tag, purpose cards
│           ├── NotebookHeader.tsx         # Theme toggle, Close/Open button, Word Bank, API status, API Key
│           ├── NotebookSpread.tsx         # Open two-page spiral spread with outer Close Cover tab
│           ├── LeftWritingPage.tsx        # Bookmark tabs, date picker, 34px ruled textarea, prompts, CTA
│           ├── SpiralSpine.tsx            # 14 metallic 3D rings (silver or gold) with punched holes
│           ├── RightFeedbackPage.tsx      # Score verdict, bars, red-pen fixes, rewrite, sticky note, chart
│           ├── WordBankDrawer.tsx         # Quick Revision interactive flashcard deck
│           ├── ProgressChart.tsx          # Responsive SVG Weekly Score Trend chart
│           ├── SavedPagesStrip.tsx        # Bottom scrollable index of saved diary pages
│           ├── PurposeOnboardingModal.tsx # Purpose mode switcher modal
│           └── ApiKeyModal.tsx            # Optional Gemini API key settings modal
│
└── backend/                               # Python FastAPI REST API (port 8000)
    ├── .env                               # GEMINI_API_KEY & CORS_ORIGINS
    ├── .env.example
    ├── requirements.txt
    ├── main.py                            # FastAPI app, CORS, SQLite lifespan init, routers
    ├── models/schemas.py                  # Pydantic v2 request/response models
    ├── services/
    │   ├── gemini_analyzer.py             # google-genai (gemini-2.5-flash) + fallback wrapper
    │   ├── offline_analyzer.py            # Pure Python deterministic grammar/vocab/reuse engine
    │   └── storage_service.py             # SQLite database (data/lexilog.db) persistence
    └── routes/
        ├── analyze.py                     # POST /api/analyze
        ├── entries.py                     # GET /api/entries, POST /api/entries
        └── wordbank.py                    # GET/POST/PATCH/DELETE /api/wordbank
```

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15+ (App Router), React 19, TypeScript (`strict: true`), Tailwind CSS v4, `lucide-react`, `next/font/google` |
| **Backend** | Python 3.11+, FastAPI, Uvicorn, Pydantic v2, `python-dotenv` |
| **AI Engine** | Google Gemini API (`google-genai` SDK, `gemini-2.5-flash`) + Built-in Offline Analyzer |
| **Persistence** | SQLite (`backend/data/lexilog.db`) + Browser `localStorage` fallback |

---

## Quick Start (How to Run Locally)

### Prerequisites
- **Node.js** `20+` and **npm**
- **Python** `3.11+` and **pip**

### 1. Start the FastAPI Backend (`http://localhost:8000`)
```powershell
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
- Interactive Swagger API docs will be available at `http://localhost:8000/docs`.
- Health check: `http://localhost:8000/api/health`.

### 2. Start the Next.js Frontend (`http://localhost:3000`)
Open a second terminal:
```powershell
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## Environment Variables

Both environment files are pre-created for immediate local development and ignored by `.gitignore`:

### `backend/.env`
```env
GEMINI_API_KEY=your_gemini_api_key_here
CORS_ORIGINS=http://localhost:3000
```
- Replace `your_gemini_api_key_here` with a real key from [Google AI Studio](https://aistudio.google.com/apikey) to enable **Gemini 2.5 Flash** deep reviews.
- Leave it as-is (or blank) to run with the built-in **Offline Coach** automatically.
- You can also paste a Gemini API key at runtime via the **API Key** button in the top-right header (stored only in your browser's `localStorage` and forwarded via `x-gemini-api-key`).

### `frontend/.env.local`
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

---

## How to Use LexiLog (Daily Workflow)

1. **Choose Your Theme & Purpose on the Closed Cover:**
   - Toggle **Sage Linen 🌿** or **Midnight Leather 🌙** in the top-right bar.
   - Select **Daily Journal**, **Business English**, or **Academic Study** directly on the front cover.
   - Click **OPEN NOTEBOOK →** (or click anywhere on the cover) to flip it open in 3D.
2. **Write Your Daily Page (Left Page):**
   - Use the **Yesterday**, **Today**, or **Tomorrow** bookmark tabs (or the date picker) to pick a date.
   - Type directly on the `34px` ruled lines. Toggle between **Handwritten Ink** and **Neat Serif** anytime.
   - Stuck? Click **Need an idea?** for a purpose-tailored prompt, or **Fill Sample Entry** to test immediately.
3. **Check & Save Page:**
   - Click **Check & Save Page**. The right page updates with your **Yesterday vs. Today Progress Verdict**, **Grammar / Vocabulary / Fluency** bars, red-pen corrections, and a tailored **Natural Rewrite**.
4. **Pin New Words & Earn Reuse Bonuses:**
   - Click **+ Save** on any word in the yellow **New Words Sticky Note** to add it to **My Word Bank**.
   - Open **My Word Bank** from the top bar to practice with tap-to-flip flashcards and mark words as **Mastered**.
   - Use any pinned word in a future diary entry to trigger the **Word Reuse Bonus** celebration and boost your score!
5. **Track Progress & Close Your Diary:**
   - Hover or click dots on the **Weekly Score Trend** chart—or click cards in the bottom **Saved Notebook Pages** strip—to flip back to past days.
   - Click **Close Notebook** (or the **Close Cover** corner tab) to fold your diary shut on the desk.

---

## Backend REST API Reference

| Method & Endpoint | Description |
| :--- | :--- |
| `GET /api/health` | Returns `{"status": "ok", "service": "lexilog-backend"}`. |
| `POST /api/analyze` | Analyzes an English entry using Gemini 2.5 Flash (or Offline Coach fallback). Accepts optional `x-gemini-api-key` header. |
| `GET /api/entries` | Lists all saved diary entries from SQLite ordered by newest date first. |
| `POST /api/entries` | Creates or updates (upserts) a diary entry by `date`. |
| `GET /api/wordbank` | Lists all saved Word Bank flashcards from SQLite. |
| `POST /api/wordbank` | Pins a new word to the Word Bank (upserts by `term`). |
| `PATCH /api/wordbank/{id}` | Updates `mastered` (`bool`) and/or `timesReused` (`int`). |
| `DELETE /api/wordbank/{id}` | Removes a word from the Word Bank. |

### Example `POST /api/analyze` Request
```json
{
  "date": "2026-12-16",
  "rawText": "Today i checked the client report and we need to fix a small problem before friday.",
  "purposeMode": "business",
  "previousEntry": {
    "date": "2026-12-15",
    "rawText": "Yesterday we aligned on the sprint roadmap.",
    "scores": { "grammar": 73, "vocabulary": 75, "fluency": 75, "overall": 74 }
  },
  "savedWords": ["resolve", "expedite"]
}
```

---

## Offline Mode & Graceful Fallbacks

LexiLog is designed so **nothing ever breaks**, even without cloud keys or a running backend:
- **No Gemini API Key:** `backend/services/gemini_analyzer.py` detects blank or placeholder keys (`your_gemini_api_key_here`) and automatically runs `offline_analyzer.py`.
- **FastAPI Backend Offline:** `frontend/src/lib/apiClient.ts` shows **Local Fallback** in the header, runs the client-side analyzer, and saves all entries & Word Bank cards safely in `localStorage`.
- **First Visit Demo:** Automatically seeds 4 consecutive days of realistic entries per Purpose Mode so the progress verdict and Weekly Score Trend chart work immediately.

---

## Troubleshooting

- **Header shows `Local Fallback` instead of `API Online`:** Make sure the FastAPI server is running on port `8000` (`uvicorn main:app --reload --port 8000` inside `backend/`) and `frontend/.env.local` has `NEXT_PUBLIC_API_URL=http://localhost:8000`.
- **CORS error in browser console:** Verify `CORS_ORIGINS=http://localhost:3000` in `backend/.env` matches the port your Next.js dev server is using.
- **Want to reset demo data?** Clear `localStorage` in your browser DevTools (Application → Local Storage) and delete `backend/data/lexilog.db`, then refresh.
