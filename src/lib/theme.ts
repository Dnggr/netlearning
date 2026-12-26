"use client";
import { useSyncExternalStore } from "react";

export const THEME_KEY = "netlearning-theme";

export const themes = [
  { id: "light", name: "Daylight", colors: ["#eef3f7", "#14233b"] },
  { id: "dark", name: "Server room", colors: ["#17243a", "#e7eef7"] },
  { id: "terminal", name: "Terminal", colors: ["#050d08", "#b9f7c6"] },
];
// Runs in <head> before the page paints, so the saved theme never flashes in late.
// Only an id we know is written to the DOM, whatever happens to be in storage.
// It also notes what the sky looks like at this hour, for the scenes in the city.
export const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch(e){}document.documentElement.dataset.theme=${JSON.stringify(themes.map((t) => t.id))}.indexOf(t)<0?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;var h=new Date().getHours();document.documentElement.dataset.sky=h<5||h>19?"night":h<9?"dawn":h<17?"day":"dusk"`;

function subscribe(cb: () => void) {
  window.addEventListener("theme", cb);
  return () => window.removeEventListener("theme", cb);
}

export function useTheme() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme ?? "light",
    () => "light",
  );
}

// origin: where on the screen the change was asked for. The new colours spread out from there.
export function setTheme(id: string, origin?: { x: number; y: number }) {
  if (!themes.some((t) => t.id === id)) return;
  try {
    localStorage.setItem(THEME_KEY, id);
  } catch {
    // Not saved, but the theme still applies for this visit.
  }
  const root = document.documentElement;
  const apply = () => {
    root.dataset.theme = id;
    window.dispatchEvent(new Event("theme"));
  };
  if (!origin || root.dataset.theme === id || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
  root.style.setProperty("--spread-x", `${origin.x}px`);
  root.style.setProperty("--spread-y", `${origin.y}px`);
  root.classList.add("theme-change");
  document
    .startViewTransition(apply)
    .finished.catch(() => {})
    .then(() => root.classList.remove("theme-change"));
}
