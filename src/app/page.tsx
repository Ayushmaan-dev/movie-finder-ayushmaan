"use client";

import { useEffect, useState } from "react";
import { Movie } from "@/lib/types";
import { searchMovies } from "@/lib/omdb";
import { useDebounce } from "@/hooks/useDebounce";
import { useFavorites } from "@/lib/favorites-context";
import { MovieCard } from "@/components/MovieCard";
import { Pagination } from "@/components/Pagination";
import { SearchBar } from "@/components/SearchBar";
import { Tabs } from "@/components/Tabs";
import { LoadingGrid, ErrorState, EmptyState } from "@/components/States";

// OMDb's search endpoint requires a non-empty query string — it has no
// "browse everything" mode. So our default "browse" view is really just a
// search for a popular, high-volume term that surfaces a wide variety of
// movies. This is the cleanest way to have a non-empty homepage grid
// without OMDb supporting true browse/discover behavior (TMDB has a
// dedicated /discover endpoint; OMDb does not).
const DEFAULT_BROWSE_QUERY = "movie";
const PAGE_SIZE = 12; // matches R1's required page size, used for client-side favorites pagination too

type Tab = "browse" | "favorites";

export default function HomePage() {
  const [tab, setTab] = useState<Tab>("browse");
  const { favorites } = useFavorites();

  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 450);

  const [page, setPage] = useState(1);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const activeQuery = debouncedSearch.trim() || DEFAULT_BROWSE_QUERY;
  const isSearching = debouncedSearch.trim().length > 0;

  // Reset to page 1 whenever the search term OR the active tab changes.
  // Staying on page 5 of a brand-new search (or after switching tabs) would
  // almost always show an empty page.
  //
  // This is deliberately NOT a useEffect that calls setPage(). React's docs
  // (and the react-hooks/set-state-in-effect lint rule) flag setState-inside-
  // effect as a smell because it causes an extra render pass: render with old
  // state -> effect fires -> setState -> re-render with new state.
  //
  // The "derived state during render" pattern below avoids that extra pass:
  // we track the *previous* (query, tab) pair, compare it on every render,
  // and adjust `page` synchronously during render itself if either changed.
  // This is one of the few cases React's docs explicitly endorse calling
  // setState during render (see "Adjusting state based on a prop change" in
  // the React docs on You Might Not Need an Effect).
  const resetKey = `${tab}:${activeQuery}`;
  const [lastResetKey, setLastResetKey] = useState(resetKey);
  if (resetKey !== lastResetKey) {
    setLastResetKey(resetKey);
    setPage(1);
  }

  // Fetch from the OMDb API only when on the Browse tab. Favorites are
  // entirely local (already in memory via useFavorites), so no fetch needed.
  useEffect(() => {
    if (tab !== "browse") return;

    let cancelled = false;

    async function fetchMovies() {
      setStatus("loading");
      try {
        const result = await searchMovies(activeQuery, page);
        if (cancelled) return; // avoid setting state from a stale/out-of-order request
        setMovies(result.movies);
        setTotalPages(result.totalPages);
        setStatus("success");
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          err instanceof Error ? err.message : "Something went wrong fetching movies."
        );
        setStatus("error");
      }
    }

    fetchMovies();
    return () => {
      cancelled = true;
    };
  }, [tab, activeQuery, page]);

  // Favorites pagination is computed client-side, the same 12-per-page slice
  // pattern as the browse tab, for visual/UX consistency between the two.
  const favoritesTotalPages = Math.ceil(favorites.length / PAGE_SIZE);
  const favoritesPageItems = favorites.slice(
    (page - 1) * PAGE_SIZE,
    (page - 1) * PAGE_SIZE + PAGE_SIZE
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-zinc-100">Movie Finder</h1>
        {tab === "browse" && (
          <SearchBar value={searchInput} onChange={setSearchInput} />
        )}
      </div>

      <div className="mb-6">
        <Tabs active={tab} onChange={setTab} favoritesCount={favorites.length} />
      </div>

      {tab === "browse" && (
        <>
          {status === "loading" && <LoadingGrid />}

          {status === "error" && (
            <ErrorState message={errorMessage} onRetry={() => setPage((p) => p)} />
          )}

          {status === "success" && movies.length === 0 && (
            <EmptyState query={debouncedSearch} />
          )}

          {status === "success" && movies.length > 0 && (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {movies.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            </>
          )}

          {!isSearching && status === "success" && (
            <p className="mt-6 text-center text-xs text-zinc-600">
              Showing popular results. Use the search bar to find a specific title.
            </p>
          )}
        </>
      )}

      {tab === "favorites" && (
        <>
          {favorites.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-zinc-800 bg-zinc-900/50 px-6 py-16 text-center">
              <p className="text-sm text-zinc-300">No favorites yet</p>
              <p className="text-xs text-zinc-500">
                Tap the heart on any movie to save it here.
              </p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                {favoritesPageItems.map((movie) => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>
              <Pagination
                currentPage={page}
                totalPages={favoritesTotalPages}
                onPageChange={setPage}
              />
            </>
          )}
        </>
      )}
    </main>
  );
}
