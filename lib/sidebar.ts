import { useSyncExternalStore } from "react";

/** The sidebar can shrink to icons on large screens. The choice is an attribute on <html>, so CSS can use it before React loads: the script in app/layout.tsx reads the same key. */
const KEY = "teamly-sidebar";

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const isMini = () => document.documentElement.dataset.sidebar === "mini";

export const useSidebarMini = () => useSyncExternalStore(subscribe, isMini, () => false);

export function toggleSidebar() {
  const next = isMini() ? "wide" : "mini";
  document.documentElement.dataset.sidebar = next;
  try { localStorage.setItem(KEY, next); } catch { /* Private mode: the choice lasts until the page closes. */ }
  listeners.forEach((listener) => listener());
}
