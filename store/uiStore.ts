"use client";

import { create } from "zustand";

type ActiveTab = "library" | "playlists" | "authors" | "dashboard";

type UIState = {
  sidebarOpen: boolean;
  playerExpanded: boolean;
  activeTab: ActiveTab;
  toggleSidebar: () => void;
  togglePlayerExpanded: () => void;
  setActiveTab: (tab: ActiveTab) => void;
};

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  playerExpanded: false,
  activeTab: "library",
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  togglePlayerExpanded: () =>
    set((state) => ({ playerExpanded: !state.playerExpanded })),
  setActiveTab: (activeTab) => set({ activeTab }),
}));
