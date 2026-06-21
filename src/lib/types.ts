// Shape of a single movie as returned by OMDb's search endpoint (?s=)
// This is the "lightweight" shape — no full plot, ratings, etc.
export interface OmdbSearchItem {
  Title: string;
  Year: string;
  imdbID: string;
  Type: string; // "movie" | "series" | "episode"
  Poster: string; // URL, or the literal string "N/A" if missing
}

// Raw response shape from OMDb's search endpoint
export interface OmdbSearchResponse {
  Search?: OmdbSearchItem[];
  totalResults?: string; // OMDb returns this as a string, e.g. "182"
  Response: "True" | "False";
  Error?: string; // present when Response is "False"
}

// Shape of a single movie as returned by OMDb's detail endpoint (?i=)
// This has everything: plot, rating, runtime, genre, etc.
export interface OmdbDetail {
  Title: string;
  Year: string;
  Rated: string;
  Released: string;
  Runtime: string;
  Genre: string;
  Director: string;
  Writer: string;
  Actors: string;
  Plot: string;
  Language: string;
  Country: string;
  Poster: string;
  imdbRating: string;
  imdbID: string;
  Response: "True" | "False";
  Error?: string;
}

// Our app's internal, normalized movie shape.
// We map OMDb's PascalCase fields into this so the rest of the app
// doesn't need to know OMDb's quirks (e.g. "N/A" strings, string numbers).
export interface Movie {
  id: string;
  title: string;
  year: string;
  poster: string | null; // null instead of "N/A"
  rating: number | null; // parsed from imdbRating, null if "N/A"
}
