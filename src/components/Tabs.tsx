interface TabsProps {
  active: "browse" | "favorites";
  onChange: (tab: "browse" | "favorites") => void;
  favoritesCount: number;
}

export function Tabs({ active, onChange, favoritesCount }: TabsProps) {
  return (
    <div className="flex gap-1 rounded-lg bg-zinc-900 p-1">
      <button
        onClick={() => onChange("browse")}
        className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
          active === "browse"
            ? "bg-zinc-700 text-zinc-100"
            : "text-zinc-400 hover:text-zinc-200"
        }`}
      >
        Browse
      </button>
      <button
        onClick={() => onChange("favorites")}
        className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
          active === "favorites"
            ? "bg-zinc-700 text-zinc-100"
            : "text-zinc-400 hover:text-zinc-200"
        }`}
      >
        Favorites
        {favoritesCount > 0 && (
          <span className="ml-1.5 rounded-full bg-zinc-600 px-1.5 py-0.5 text-xs text-zinc-200">
            {favoritesCount}
          </span>
        )}
      </button>
    </div>
  );
}
