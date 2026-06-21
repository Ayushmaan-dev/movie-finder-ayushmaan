import { OmdbSearchResponse, OmdbDetail, Movie } from "./types";

const BASE_URL = "https://www.omdbapi.com/";
const API_KEY = process.env.NEXT_PUBLIC_OMDB_API_KEY;

const PAGE_SIZE = 12; // required by the assignment spec (R1)
const OMDB_PAGE_SIZE = 10; // fixed page size OMDb's API gives us, not adjustable

// Converts a raw OMDb search item into our clean internal Movie shape.
function normalizeMovie(raw: { Title: string; Year: string; imdbID: string; Poster: string }): Movie {
  return {
    id: raw.imdbID,
    title: raw.Title,
    year: raw.Year,
    poster: raw.Poster && raw.Poster !== "N/A" ? raw.Poster : null,
    rating: null, // search results don't include rating; only the detail endpoint does
  };
}

/**
 * OMDb's search endpoint always returns 10 results per "page" — that page size
 * isn't configurable. Our assignment spec requires exactly 12 results per page.
 *
 * 10 and 12 don't divide evenly, so a single requested "app page" can straddle
 * two different OMDb pages. Example: app page 1 (movies 1-12) needs OMDb page 1
 * (movies 1-10) AND the first 2 movies of OMDb page 2 (movies 11-12).
 *
 * The fix: figure out which OMDb result-range our app page covers, fetch every
 * OMDb page that overlaps that range, concatenate them, then slice out exactly
 * the 12 we need.
 */
export async function searchMovies(
  query: string,
  appPage: number
): Promise<{ movies: Movie[]; totalResults: number; totalPages: number }> {
  if (!API_KEY) {
    throw new Error(
      "Missing OMDb API key. Add NEXT_PUBLIC_OMDB_API_KEY to your .env.local file."
    );
  }

  // Index range (0-based, inclusive start / exclusive end) this app page covers
  // e.g. appPage=1 -> [0, 12), appPage=2 -> [12, 24)
  const startIndex = (appPage - 1) * PAGE_SIZE;
  const endIndex = startIndex + PAGE_SIZE;

  // Which OMDb pages (1-based) overlap that index range?
  const firstOmdbPage = Math.floor(startIndex / OMDB_PAGE_SIZE) + 1;
  const lastOmdbPage = Math.floor((endIndex - 1) / OMDB_PAGE_SIZE) + 1;

  const pagesToFetch: number[] = [];
  for (let p = firstOmdbPage; p <= lastOmdbPage; p++) pagesToFetch.push(p);

  const responses = await Promise.all(
    pagesToFetch.map((p) =>
      fetch(
        `${BASE_URL}?apikey=${API_KEY}&s=${encodeURIComponent(query)}&page=${p}&type=movie`
      ).then((res) => res.json() as Promise<OmdbSearchResponse>)
    )
  );

  // OMDb returns Response: "False" with an Error message when there are no
  // results at all (not just an empty page) — e.g. searching "asdkfjh"
  const firstResponse = responses[0];
  if (firstResponse.Response === "False" || !firstResponse.Search) {
    return { movies: [], totalResults: 0, totalPages: 0 };
  }

  const totalResults = parseInt(firstResponse.totalResults ?? "0", 10);
  const totalPages = Math.ceil(totalResults / PAGE_SIZE);

  // Concatenate all fetched OMDb pages in order, then slice to our 12-item window.
  // We slice by the offset *within the first fetched OMDb page*, since our
  // startIndex might not align to an OMDb page boundary.
  const offsetWithinFirstPage = startIndex % OMDB_PAGE_SIZE;
  const allFetchedItems = responses.flatMap((r) => r.Search ?? []);
  const pageItems = allFetchedItems.slice(
    offsetWithinFirstPage,
    offsetWithinFirstPage + PAGE_SIZE
  );

  return {
    movies: pageItems.map(normalizeMovie),
    totalResults,
    totalPages,
  };
}

/** Fetch full detail for a single movie by its imdbID. */
export async function getMovieDetail(imdbId: string): Promise<OmdbDetail> {
  if (!API_KEY) {
    throw new Error(
      "Missing OMDb API key. Add NEXT_PUBLIC_OMDB_API_KEY to your .env.local file."
    );
  }

  const res = await fetch(`${BASE_URL}?apikey=${API_KEY}&i=${imdbId}&plot=full`);
  const data: OmdbDetail = await res.json();

  if (data.Response === "False") {
    throw new Error(data.Error ?? "Movie not found.");
  }

  return data;
}
