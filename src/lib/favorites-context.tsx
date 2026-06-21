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
  // `realFavorites` holds the actual data, loaded lazily from localStorage.
  // `mounted` starts false and flips true inside a useEffect, which only
  // ever runs in the browser, after the first render has already been
  // committed and matched against the server's HTML.
  //
  // Why this two-step is necessary (and a single lazy initializer is NOT
  // enough): even though the lazy initializer below correctly returns `[]`
  // during server rendering, on the *client* it runs synchronously during
  // the very first render and immediately returns the real localStorage
  // data. That means the client's first render already differs from the
  // server's first render — which is exactly what triggers a hydration
  // mismatch, not just a timing/flash issue.
  //
  // By only exposing `realFavorites` once `mounted` is true (which can only
  // become true *after* the first render), we guarantee the first client
  // render reports `[]`, identically to the server — then a second render
  // immediately after swaps in the real data. React expects and handles
  // this kind of post-mount state update fine; it just can't tolerate the
  // *first* render disagreeing with the server.
  const [realFavorites, setRealFavorites] = useState<Movie[]>(() => {
    if (typeof window === "undefined") return [];
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      // Corrupted localStorage data shouldn't crash the app — just start empty.
      return [];
    }
  });
  const [mounted, setMounted] = useState(false);

  // This is the canonical "detect that we've mounted on the client" pattern.
  // Unlike most setState-in-effect cases the lint rule below is designed to
  // catch, this one can't be replaced by deriving state during render: the
  // entire point is to deliberately force a *second* render that's allowed
  // to render different content than the first (server-matching) render.
  // There is no way to derive "has a second render happened yet"
  // synchronously during the first render itself.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  const favorites = mounted ? realFavorites : [];

  // Persist to localStorage every time the real favorites change. Guarded
  // by `mounted` so we never write during the artificial pre-mount [] state.
  useEffect(() => {
    if (!mounted) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(realFavorites));
  }, [realFavorites, mounted]);

  function isFavorite(id: string) {
    return favorites.some((m) => m.id === id);
  }

  function toggleFavorite(movie: Movie) {
    setRealFavorites((prev) =>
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
