# Movie Finder

A movie discovery app built with Next.js (App Router) and TypeScript. Browse movies, search by title, view full details, and save favorites that persist across reloads.

Built for the FlowLaunch Full Stack Developer Intern practical assignment.

## Data source

This project uses the **[OMDb API](https://www.omdbapi.com/)** rather than TMDB. TMDB's site was unreachable during development, so I switched to OMDb (permitted by the brief, section 2). OMDb's search endpoint returns a fixed 10 results per page — to satisfy the assignment's requirement of exactly 12 results per page, `src/lib/omdb.ts` fetches and merges multiple OMDb pages as needed and slices out exactly 12. See `AI_LOG.md` for details on this logic.

## Features

- **Browse** — responsive grid (2–6 columns depending on screen size) showing poster, title, year, and rating
- **Search** — debounced live search against the OMDb API (no results spam on every keystroke)
- **Pagination** — manual Next/Previous buttons, exactly 12 results per page (no infinite scroll), on both the Browse and Favorites tabs
- **Details** — dedicated page per movie (`/movie/[id]`) with full plot, cast, director, runtime, genre
- **Favorites** — heart icon toggle (with a subtle pop animation) on cards and detail page, persisted to `localStorage`, survives page reload. A dedicated Favorites tab on the home page shows your full saved collection, paginated the same way as Browse.
- **States** — loading skeletons, error state with retry, empty state for no search results

## Getting started locally

### 1. Clone and install

```bash
git clone https://github.com/Ayushmaan-dev/movie-finder-ayushmaan.git
cd movie-finder-ayushmaan
npm install
```

### 2. Get a free OMDb API key

1. Go to https://www.omdbapi.com/apikey.aspx
2. Select the **FREE** tier (1,000 requests/day)
3. Enter your email and submit
4. Check your inbox for an activation link and click it — this activates the key emailed to you

### 3. Configure environment variables

Create a file named `.env.local` in the project root:

```
NEXT_PUBLIC_OMDB_API_KEY=your_key_here
```

(See `.env.local.example` for the template.)

### 4. Run the dev server

```bash
npm run dev
```

Open http://localhost:3000.

## Tech stack

- Next.js 16 (App Router, TypeScript)
- Tailwind CSS
- OMDb API (no backend/database — frontend-only as permitted by the brief)

## Project structure

```
src/
  app/
    page.tsx              # Home page: browse + search + pagination
    movie/[id]/page.tsx   # Movie detail page
    layout.tsx            # Root layout, FavoritesProvider, footer
  components/
    MovieCard.tsx
    Pagination.tsx
    SearchBar.tsx
    States.tsx             # Loading / Error / Empty states
  lib/
    omdb.ts                # API client + pagination remapping logic
    types.ts                # TypeScript types
    favorites-context.tsx   # Global favorites state (localStorage-backed)
  hooks/
    useDebounce.ts
```

## Deployment

Live URL: _(added after deploying to Vercel)_
