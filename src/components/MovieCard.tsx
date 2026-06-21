"use client";

import Image from "next/image";
import Link from "next/link";
import { Movie } from "@/lib/types";
import { useFavorites } from "@/lib/favorites-context";

export function MovieCard({ movie }: { movie: Movie }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(movie.id);

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl bg-zinc-900 shadow-sm ring-1 ring-zinc-800 transition hover:ring-zinc-600">
      <Link href={`/movie/${movie.id}`} className="block">
        <div className="relative aspect-[2/3] w-full bg-zinc-800">
          {movie.poster ? (
            <Image
              src={movie.poster}
              alt={`${movie.title} poster`}
              fill
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 25vw, 16vw"
              className="object-cover transition group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-zinc-500">
              No poster available
            </div>
          )}
        </div>
      </Link>

      {/* Favorite toggle — stopPropagation so clicking the heart doesn't
          also trigger the parent Link navigation underneath it */}
      <button
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          toggleFavorite(movie);
        }}
        aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-lg backdrop-blur transition hover:bg-black/80"
      >
        <span className={favorited ? "text-red-500" : "text-white/80"}>
          {favorited ? "♥" : "♡"}
        </span>
      </button>

      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-medium text-zinc-100">
          {movie.title}
        </h3>
        <div className="mt-auto flex items-center justify-between text-xs text-zinc-400">
          <span>{movie.year}</span>
          {movie.rating !== null && (
            <span className="flex items-center gap-1 text-amber-400">
              ★ {movie.rating.toFixed(1)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
