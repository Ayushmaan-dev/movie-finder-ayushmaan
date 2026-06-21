"use client";

import { useEffect, useState } from "react";
import { Movie } from "@/lib/types";
import { searchMovies } from "@/lib/omdb";
import { useDebounce } from "@/hooks/useDebounce";
import { MovieCard } from "@/components/MovieCard";
import { Pagination } from "@/components/Pagination";
import { SearchBar } from "@/components/SearchBar";
import { LoadingGrid, ErrorState, EmptyState } from "@/components/States";

// OMDb's search endpoint requires a non-empty query string — it has no
// "browse everything" mode. So our default "browse" view is really just a
// search for a popular, high-volume term that surfaces a wide variety of
// movies. This is the cleanest way to have a non-empty homepage grid
// without OMDb supporting true browse/discover behavior (TMDB has a
// dedicated /discover endpoint; OMDb does not).
const DEFAULT_BROWSE_QUERY = "movie";

export default function HomePage() {
  const [searchInput, setSearchInput] = useState("");
  const debouncedSearch = useDebounce(searchInput, 450);

  const [page, setPage] = useState(1);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [status, setStatus] = useState<"idle" | "loading" | "error" | "success">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  const activeQuery = debouncedSearch.trim() || DEFAULT_BROWSE_QUERY;
  const isSearching = debouncedSearch.trim().length > 0;

  // Reset to page 1 whenever the search term changes — staying on, say,
  // page 5 of a brand-new search would almost always show an empty page.
  //
  // This is deliberately NOT a useEffect that calls setPage(). React's docs
  // (and the react-hooks/set-state-in-effect lint rule) flag setState-inside-
  // effect as a smell because it causes an extra render pass: render with old
  // state -> effect fires -> setState -> re-render with new state.
  //
  // The "derived state during render" pattern below avoids that extra pass:
  // we track the *previous* query, compare it on every render, and adjust
  // `page` synchronously during render itself if the query just changed.
  // This is one of the few cases React's docs explicitly endorse calling
  // setState during render (see "Adjusting state based on a prop change" in
  // the React docs on You Might Not Need an Effect).
  const [lastQuery, setLastQuery] = useState(activeQuery);
  if (activeQuery !== lastQuery) {
    setLastQuery(activeQuery);
    setPage(1);
  }

  useEffect(() => {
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
  }, [activeQuery, page]);

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-semibold text-zinc-100">Movie Finder</h1>
        <SearchBar value={searchInput} onChange={setSearchInput} />
      </div>

      {status === "loading" && <LoadingGrid />}

      {status === "error" && (
        <ErrorState
          message={errorMessage}
          onRetry={() => setPage((p) => p)}
        />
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
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </>
      )}

      {!isSearching && status === "success" && (
        <p className="mt-6 text-center text-xs text-zinc-600">
          Showing popular results. Use the search bar to find a specific title.
        </p>
      )}
    </main>
  );
}
