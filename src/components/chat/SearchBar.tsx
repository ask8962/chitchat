import { Search } from "lucide-react";
import { useUIStore } from "@/store/uiStore";

export function SearchBar() {
  const { searchQuery, setSearchQuery } = useUIStore();

  return (
    <div className="border-b border-[var(--border-subtle)] bg-[rgba(10,14,18,0.46)] px-4 pb-4">
      <div className="relative flex h-11 w-full items-center overflow-hidden rounded-lg border border-white/10 bg-[rgba(255,255,255,0.045)] transition-colors focus-within:border-[rgba(49,196,141,0.55)] focus-within:bg-[rgba(255,255,255,0.06)]">
        <div className="flex items-center justify-center pl-4 text-[var(--text-muted)]">
          <Search size={17} />
        </div>
        <input
          type="text"
          placeholder="Search or start new chat"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="h-full w-full border-none bg-transparent pl-3 pr-4 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
        />
      </div>
    </div>
  );
}
