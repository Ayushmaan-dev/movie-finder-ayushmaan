# AI_LOG.md

## Tools Used
- **Claude** (Anthropic) — primary tool for architecture decisions, full component/logic generation, and debugging during this build.
- **Gemini CLI** — used in earlier projects to cross-check suggestions; not used for this specific build since the timeline was tight, but my normal workflow is to cross-reference Claude and Gemini before applying anything non-trivial.

## Best Prompts

**1. "tmdb is not working suggest me another"**
Why it worked: instead of trying to debug a dead end (TMDB's signup page wasn't loading for me), I let the AI quickly evaluate alternatives and explain the tradeoff (OMDb has a simpler signup but a fixed 10-results-per-page API, versus the brief's required 12). That tradeoff is what led directly to the pagination-remapping logic described below — a one-line prompt surfaced a real architectural decision I had to understand and approve, not just accept blindly.

**2. "Want to try OMDb API instead?" → I confirmed, then asked it to walk me through exactly what changes** 
Why it worked: rather than letting the AI silently swap the API and hope the spec still held, I made sure it explained *before* writing code how OMDb's lack of a 12-per-page mode would be handled. This forced the actual fix (fetching multiple OMDb pages and slicing them to exactly 12) to be explained to me in plain terms, so I could verify it actually satisfies R1 instead of just trusting that it does.

**3. Asked for separate detail page vs. modal, and live API search vs. client-side filtering before any code was written**
Why it worked: front-loading these two product decisions before scaffolding meant the architecture (dynamic route for `/movie/[id]`, debounced search hitting the live API) was decided once, deliberately, instead of being bolted on or refactored later under time pressure.

**4. "I dont find any favourites page... also when clicking the fav button it should have a lil subtle animations"**
Why it worked: this was a deliberate post-build review pass — clicking through the finished app and noticing two real gaps (no way to see your full favorites collection in one place, and the heart toggle felt static/abrupt) rather than treating the first working version as done. The fix for the first issue (a Browse/Favorites tab on the home page) and the second (a CSS keyframe "pop" animation, replayable on rapid clicks via an off-then-on state trick) both required understanding *why* a naive implementation would fall short — e.g. a CSS animation class that's always present never replays on a second click — not just accepting the first thing generated.

## What I Fixed Manually

**1. The pagination math (OMDb gives 10/page, spec needs 12/page)**

This was the first real "wait, this isn't going to just work" moment. Once I switched to OMDb (TMDB's site wouldn't load for me), I assumed the pagination would be basically free — just pass a `page` number to their API and move on. Then I actually read OMDb's docs and realized their search endpoint hands back exactly 10 results per page, full stop, no parameter to change it. The assignment spec is explicit that it has to be exactly 12. Those two numbers don't share a common factor in any clean way, so there was no shortcut here.

I had the fix explained to me conceptually first before I let any code get written: if I want "page 1" to mean items 1–12, that range doesn't line up with OMDb's own page boundaries (items 1–10, then 11–20). So app-page 1 actually needs data from *two* OMDb pages — all of OMDb page 1, plus the first 2 items of OMDb page 2. I didn't fully trust this until I sat down and traced it by hand for a couple of pages on paper: page 1 → OMDb pages 1, offset 0. Page 2 (items 13–24) → that's OMDb page 2 (items 11–20) and OMDb page 3 (items 21–30), offset 2 into the combined list. Once I confirmed that matched what the code was actually doing (`offsetWithinFirstPage`), I trusted it. If I get asked about this in an interview, this is genuinely the part I'd want to whiteboard, because it's the one place a silent off-by-one would have made the app *look* fine while quietly violating R1.

**2. The hydration error that only showed up after I added the favorites count badge**

This one was a "well that's annoying" moment because the app had been working fine, then broke the moment I added a small unread-style counter showing how many favorites you have. The error Next.js threw was a hydration mismatch, and my first reaction honestly was "but I already handle localStorage safely, I used the lazy `useState` initializer trick for exactly this reason."

Turns out that fix was only half right. It correctly returns `[]` when rendering on the server (since `localStorage` doesn't exist there), but I hadn't actually thought through what happens on the *client's first render* — that lazy initializer runs synchronously there too, and it immediately picks up whatever's already saved in your browser's localStorage. So if you'd ever favorited a movie before, your very first client-side render already shows "1 favorite," while the server's render said "0 favorites." React compares those two and throws the mismatch.

The actual fix needed a second flag — `mounted`, set inside a `useEffect` that only fires after the page has already painted once. Until that flag flips to true, the app pretends favorites is empty even on the client, matching the server exactly. Only on the *next* render does it swap in your real data. I want to be able to explain this clearly if asked, because it's a genuinely common React/Next.js gotcha: anything that reads from the browser (localStorage, `window`, `navigator`, etc.) needs to agree with the server on the very first render, even if that means deliberately showing "wrong" data for one frame before correcting it.

I also had to justify silencing an ESLint rule here (`react-hooks/set-state-in-effect`), which normally flags calling `setState` inside `useEffect` as a smell. In this one case it's not a smell — it's literally the only way to detect "we've mounted on the client" — so rather than just slapping a disable comment on it, I wrote out why this specific case is an exception, in case anyone (including future me) wonders why the rule's been turned off here.
