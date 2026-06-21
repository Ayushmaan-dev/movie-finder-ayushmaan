import { useEffect, useState } from "react";

/**
 * Returns a "debounced" version of `value` that only updates after the user
 * has stopped changing it for `delayMs` milliseconds.
 *
 * Why this matters here: search is wired to live-query the OMDb API on every
 * keystroke. Without debouncing, typing "spider-man" (10 characters) would
 * fire 10 separate API requests, most of which get thrown away instantly as
 * the next keystroke arrives. Debouncing waits until the user pauses typing
 * before firing the request, cutting that down to ~1 request per pause.
 */
export function useDebounce<T>(value: T, delayMs: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    // If `value` changes again before delayMs elapses, this cleanup cancels
    // the pending timeout — that's the actual mechanism that makes it "debounce"
    // instead of just "delay".
    return () => clearTimeout(timer);
  }, [value, delayMs]);

  return debouncedValue;
}
