import type { Metadata } from "next";
import "./globals.css";
import { FavoritesProvider } from "@/lib/favorites-context";

export const metadata: Metadata = {
  title: "Movie Finder",
  description: "Browse, search, and save your favorite movies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-zinc-950 font-sans">
        <FavoritesProvider>
          <div className="flex-1">{children}</div>
          {/* Required footer marker (R4) — exact text, present on every page */}
          <footer className="border-t border-zinc-800 py-6 text-center text-xs text-zinc-500">
            Built for Jeevan — Ayushmaan
          </footer>
        </FavoritesProvider>
      </body>
    </html>
  );
}
