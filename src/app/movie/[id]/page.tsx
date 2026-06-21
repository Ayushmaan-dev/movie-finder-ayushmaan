"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { OmdbDetail } from "@/lib/types";
import { getMovieDetail } from "@/lib/omdb";
import { useFavorites } from "@/lib/favorites-context";
import { ErrorState } from "@/components/States";

export default function MovieDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { isFavorite, toggleFavorite } = useFavorites();

  const [movie, setMovie] = useState<OmdbDetail | null>(null);
  const [status, setStatus] = useState<"loading" | "error" | "success">("loading");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchDetail() {
      setStatus("loading");
      try {
        const data = await getMovieDetail(id);
        if (cancelled) return;
        setMovie(data);
        setStatus("success");
      } catch (err) {
        if (cancelled) return;
        setErrorMessage(
          err instanceof Error ? err.message : "Could not load this movie."
        );
        setStatus("error");
      }
    }

    fetchDetail();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (status === "loading") {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="animate-pulse">
          <div className="h-6 w-24 rounded bg-zinc-800" />
          <div className="mt-6 flex flex-col gap-6 sm:flex-row">
            <div className="aspect-[2/3] w-full max-w-[260px] rounded-xl bg-zinc-800" />
            <div className="flex-1 space-y-3">
              <div className="h-8 w-2/3 rounded bg-zinc-800" />
              <div className="h-4 w-1/3 rounded bg-zinc-800" />
              <div className="h-24 w-full rounded bg-zinc-800" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (status === "error" || !movie) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-200">
          ← Back to browse
        </Link>
        <div className="mt-6">
          <ErrorState
            message={errorMessage || "Could not load this movie."}
            onRetry={() => router.refresh()}
          />
        </div>
      </main>
    );
  }

  // We need a Movie-shaped object (not the full OmdbDetail) to pass to
  // toggleFavorite, since that's the shape the favorites list/grid expects.
  const favoriteShape = {
    id: movie.imdbID,
    title: movie.Title,
    year: movie.Year,
    poster: movie.Poster && movie.Poster !== "N/A" ? movie.Poster : null,
    rating:
      movie.imdbRating && movie.imdbRating !== "N/A"
        ? parseFloat(movie.imdbRating)
        : null,
  };

  const favorited = isFavorite(movie.imdbID);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Link href="/" className="text-sm text-zinc-400 hover:text-zinc-200">
        ← Back to browse
      </Link>

      <div className="mt-6 flex flex-col gap-6 sm:flex-row">
        <div className="relative aspect-[2/3] w-full max-w-[260px] flex-shrink-0 overflow-hidden rounded-xl bg-zinc-800">
          {favoriteShape.poster ? (
            <Image
              src={favoriteShape.poster}
              alt={`${movie.Title} poster`}
              fill
              sizes="260px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-zinc-500">
              No poster available
            </div>
          )}
        </div>

        <div className="flex-1">
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-semibold text-zinc-100 sm:text-3xl">
              {movie.Title}{" "}
              <span className="font-normal text-zinc-500">({movie.Year})</span>
            </h1>
            <button
              onClick={() => toggleFavorite(favoriteShape)}
              aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
              className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xl hover:bg-zinc-700"
            >
              <span className={favorited ? "text-red-500" : "text-zinc-400"}>
                {favorited ? "♥" : "♡"}
              </span>
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-zinc-400">
            {movie.Runtime !== "N/A" && <span>{movie.Runtime}</span>}
            {movie.Genre !== "N/A" && <span>{movie.Genre}</span>}
            {movie.imdbRating !== "N/A" && (
              <span className="flex items-center gap-1 text-amber-400">
                ★ {movie.imdbRating}
              </span>
            )}
          </div>

          <p className="mt-6 leading-relaxed text-zinc-300">
            {movie.Plot !== "N/A" ? movie.Plot : "No overview available."}
          </p>

          <dl className="mt-6 grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            {movie.Director !== "N/A" && (
              <div>
                <dt className="text-zinc-500">Director</dt>
                <dd className="text-zinc-300">{movie.Director}</dd>
              </div>
            )}
            {movie.Actors !== "N/A" && (
              <div>
                <dt className="text-zinc-500">Cast</dt>
                <dd className="text-zinc-300">{movie.Actors}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </main>
  );
}
