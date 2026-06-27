import { Search } from "lucide-react";
import { useUIStore } from "@/store/uiStore";

export function SearchBar() {
  const { searchQuery, setSearchQuery } = useUIStore();

  return (
    <div className="px-4 py-3 bg-[var(--bg-card)]">
      <div className="relative flex items-center w-full h-10 rounded-xl bg-[var(--bg-secondary)] overflow-hidden">
        <div className="flex items-center justify-center pl-4 text-[var(--text-secondary)]">
          <Search size={18} />
        </div>
        <input
          type="text"
          placeholder="Search or start new chat"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-full pl-4 pr-4 bg-transparent border-none outline-none text-[var(--text-primary)] placeholder-[var(--text-muted)] text-sm"
        />
      </div>
    </div>
  );
}
