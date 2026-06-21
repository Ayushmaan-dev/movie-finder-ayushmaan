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

## What I Fixed Manually
The biggest thing I had to understand and verify by hand was the **pagination math** in `src/lib/omdb.ts`. OMDb's search endpoint is hardcoded to return 10 results per page — it is not configurable — but the assignment spec (R1) requires exactly 12 per page, no more, no less. A naive AI-generated first pass would likely have just passed OMDb's `page` parameter straight through, which would have silently violated R1 (10 results shown instead of 12, and "page 2" would not align with what a reviewer expects "page 2" to mean against a 12-per-page contract).

I had the logic explained to me step by step — converting the requested app-page into a 0-based index range, figuring out which OMDb page(s) overlap that range, fetching all of them in parallel, concatenating, and slicing out exactly 12 — and then manually traced through the math by hand for page 1 (items 0–11, needs OMDb pages 1 only... actually pages 1 and the start of 2, since 0–11 spans OMDb's 0–9 and 10–19) to confirm the offset slicing (`offsetWithinFirstPage`) was correct before trusting it. This is the one piece of logic in the app I would not have shipped without manually verifying the index math myself, since an off-by-one here would have quietly broken R1 in a way that might not be obvious from a casual click-through.
