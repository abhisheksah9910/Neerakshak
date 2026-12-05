// ============================================================
// uiStore.js - ZUSTAND demonstration (tiny global store)
// Stores one UI preference: is the sidebar open?
// Zustand needs no Provider and no reducers: create() returns a hook.
// ============================================================
import { create } from 'zustand';

export const useUiStore = create((set) => ({
  // open on big screens, closed on phones
  sidebarOpen: window.innerWidth > 900,
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  closeSidebar: () => set({ sidebarOpen: false }),
}));

// In a component:  const open = useUiStore((state) => state.sidebarOpen);
// Passing a selector means the component re-renders ONLY when that value changes.
