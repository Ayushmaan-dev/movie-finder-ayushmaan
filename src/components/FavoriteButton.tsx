"use client";

import { useState } from "react";
import { Movie } from "@/lib/types";
import { useFavorites } from "@/lib/favorites-context";

interface FavoriteButtonProps {
  movie: Movie;
  /** "card" = small overlay button used on grid cards. "detail" = larger
   *  standalone button used on the movie detail page. Only affects sizing. */
  size?: "card" | "detail";
}

interface Particle {
  id: number;
  angle: number; // degrees, direction the particle flies outward
  distance: number; // px, how far it travels
  delay: number; // ms, slight stagger so particles don't move in lockstep
  scale: number; // size variation between particles
}

let particleIdCounter = 0;

// Builds a small cluster of particles flying outward in roughly-even
// directions (with randomized jitter) so the burst looks organic rather
// than perfectly symmetric like a clock face.
function generateBurst(): Particle[] {
  const count = 6;
  return Array.from({ length: count }, (_, i) => {
    const baseAngle = (360 / count) * i;
    return {
      id: particleIdCounter++,
      angle: baseAngle + (Math.random() * 30 - 15), // jitter ±15deg
      distance: 18 + Math.random() * 10, // 18-28px outward
      delay: Math.random() * 60, // 0-60ms stagger
      scale: 0.5 + Math.random() * 0.4, // 0.5-0.9x the size of the main heart
    };
  });
}

export function FavoriteButton({ movie, size = "card" }: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(movie.id);

  // Tracks whether the pop animation should currently be applied. A CSS
  // animation only replays when its class is removed and re-added, so we
  // can't just leave the class on permanently — back-to-back clicks
  // wouldn't restart it.
  const [isAnimating, setIsAnimating] = useState(false);

  // Active burst particles. Cleared automatically once their animation ends.
  const [particles, setParticles] = useState<Particle[]>([]);

  function handleClick(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    const willBeFavorited = !favorited;
    toggleFavorite(movie);

    // Restart the pop animation: turn it off, then back on next frame. This
    // guarantees it replays even on rapid repeated clicks.
    setIsAnimating(false);
    requestAnimationFrame(() => setIsAnimating(true));

    // Only burst when *adding* a favorite, not removing one — a burst on
    // un-favoriting would read as celebrating the wrong action.
    if (willBeFavorited) {
      setParticles(generateBurst());
    }
  }

  const isCard = size === "card";

  return (
    <button
      onClick={handleClick}
      onAnimationEnd={() => setIsAnimating(false)}
      aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
      className={
        isCard
          ? "relative flex h-8 w-8 items-center justify-center overflow-visible rounded-full bg-black/60 text-lg backdrop-blur transition hover:bg-black/80"
          : "relative flex h-10 w-10 flex-shrink-0 items-center justify-center overflow-visible rounded-full bg-zinc-800 text-xl hover:bg-zinc-700"
      }
      style={isCard ? { position: "absolute", top: 8, right: 8 } : undefined}
    >
      <span
        className={`relative inline-block ${favorited ? "text-red-500" : isCard ? "text-white/80" : "text-zinc-400"} ${
          isAnimating ? "animate-heart-pop" : ""
        }`}
      >
        {favorited ? "♥" : "♡"}
      </span>

      {/* Burst particles: small hearts flying outward from center, then
          fading out. Removed from state once the animation finishes so we
          don't accumulate stale DOM nodes after repeated clicks. */}
      {particles.map((p) => (
        <span
          key={p.id}
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 text-red-500"
          style={{
            fontSize: `${0.8 * p.scale}rem`,
            animation: `heart-burst 0.6s ease-out ${p.delay}ms forwards`,
            // Custom properties read by the heart-burst keyframes in
            // globals.css to control direction/distance per-particle.
            ["--burst-x" as string]: `${Math.cos((p.angle * Math.PI) / 180) * p.distance}px`,
            ["--burst-y" as string]: `${Math.sin((p.angle * Math.PI) / 180) * p.distance}px`,
          }}
          onAnimationEnd={() => {
            setParticles((prev) => prev.filter((particle) => particle.id !== p.id));
          }}
        >
          ♥
        </span>
      ))}
    </button>
  );
}
