"use client";
import { useSyncExternalStore } from "react";

// A link of the router changes the address with pushState, and then no browser says that the # has changed.
// So this says it. It waits a moment, as the router does it in the middle of drawing a page.
let watched = false;
function watch() {
  if (watched) return;
  watched = true;
  for (const name of ["pushState", "replaceState"] as const) {
    const change = history[name];
    history[name] = function (...args) {
      change.apply(this, args);
      setTimeout(() => window.dispatchEvent(new Event("address")));
    };
  }
}

const subscribe = (cb: () => void) => {
  watch();
  window.addEventListener("hashchange", cb);
  window.addEventListener("address", cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("address", cb);
  };
};

// What comes after the # in the address. It is "" on the server.
export const useHash = () =>
  useSyncExternalStore(
    subscribe,
    () => location.hash.slice(1),
    () => "",
  );
