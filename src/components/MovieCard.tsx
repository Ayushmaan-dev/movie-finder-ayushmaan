import Image from "next/image";
import Link from "next/link";
import { Movie } from "@/lib/types";
import { FavoriteButton } from "@/components/FavoriteButton";

export function MovieCard({ movie }: { movie: Movie }) {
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

      <FavoriteButton movie={movie} size="card" />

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
