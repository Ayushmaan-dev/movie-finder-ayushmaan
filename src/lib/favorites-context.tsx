"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import { Movie } from "./types";

const STORAGE_KEY = "movie-finder-favorites";

interface FavoritesContextValue {
  favorites: Movie[];
  isFavorite: (id: string) => boolean;
  toggleFavorite: (movie: Movie) => void;
}

const FavoritesContext = createContext<FavoritesContextValue | undefined>(
  undefined
);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  // Lazy initializer: this function runs exactly once, synchronously, when
  // the component first mounts — before the first paint. That lets us read
  // localStorage and seed state without a separate useEffect+setState round
  // trip (which would cause a visible flash of "no favorites" before the
  // real data loads in).
  //
  // Note this still only runs in the browser: Next.js does run this on the
  // server during SSR too, but `typeof window === "undefined"` guards that
  // case so we never touch localStorage there.
  const [favorites, setFavorites] = useState<Movie[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      // Corrupted localStorage data shouldn't crash the app — just start empty.
      return [];
    }
  });

  // Persist to localStorage every time favorites changes. No "isLoaded" guard
  // needed anymore since the lazy initializer above means `favorites` is
  // already correct on the very first render.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
  }, [favorites]);

  function isFavorite(id: string) {
    return favorites.some((m) => m.id === id);
  }

  function toggleFavorite(movie: Movie) {
    setFavorites((prev) =>
      prev.some((m) => m.id === movie.id)
        ? prev.filter((m) => m.id !== movie.id) // remove
        : [...prev, movie] // add
    );
  }

  return (
    <FavoritesContext.Provider value={{ favorites, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext);
  if (!ctx) {
    throw new Error("useFavorites must be used within a FavoritesProvider");
  }
  return ctx;
}
