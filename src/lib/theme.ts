"use client";
import { useSyncExternalStore } from "react";

export const THEME_KEY = "netlearning-theme";
export const themes = [
  { id: "light", name: "Daylight", colors: ["#eef3f7", "#14233b"] },
  { id: "dark", name: "Server room", colors: ["#17243a", "#e7eef7"] },
  { id: "terminal", name: "Terminal", colors: ["#050d08", "#b9f7c6"] },
];

// Runs in <head> before the page paints, so the saved theme never flashes in late.
export const themeScript = `document.documentElement.dataset.theme=localStorage.getItem("${THEME_KEY}")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")`;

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

export function setTheme(id: string) {
  localStorage.setItem(THEME_KEY, id);
  document.documentElement.dataset.theme = id;
  window.dispatchEvent(new Event("theme"));
}
