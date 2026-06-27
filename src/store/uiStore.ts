import { create } from "zustand";

interface UIState {
  selectedChatId: string | null;
  sidebarOpen: boolean;
  mobileView: boolean;
  searchQuery: string;
  theme: "light" | "dark";
  profileDrawerOpen: boolean;

  setSelectedChatId: (id: string | null) => void;
  setSidebarOpen: (open: boolean) => void;
  setMobileView: (isMobile: boolean) => void;
  setSearchQuery: (query: string) => void;
  setTheme: (theme: "light" | "dark") => void;
  setProfileDrawerOpen: (open: boolean) => void;
}

export const useUIStore = create<UIState>((set) => ({
  selectedChatId: null,
  sidebarOpen: true,
  mobileView: false,
  searchQuery: "",
  theme: "dark", // default
  profileDrawerOpen: false,

  setSelectedChatId: (id) => set({ selectedChatId: id }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setMobileView: (isMobile) => set({ mobileView: isMobile }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setTheme: (theme) => set({ theme }),
  setProfileDrawerOpen: (open) => set({ profileDrawerOpen: open }),
}));
