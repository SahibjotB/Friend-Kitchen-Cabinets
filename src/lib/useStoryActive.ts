"use client";

import { useSyncExternalStore } from "react";

/**
 * True while the landing scroll story is still playing (its sticky stage fills the screen).
 * The navbar and phone call bar stay hidden until it ends.
 * Server render assumes it's playing so the home page never flashes the navbar.
 */
function subscribe(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  window.addEventListener("resize", cb);
  const mo = new MutationObserver(cb);
  mo.observe(document.body, { childList: true, subtree: true });
  return () => {
    window.removeEventListener("scroll", cb);
    window.removeEventListener("resize", cb);
    mo.disconnect();
  };
}

function snapshot() {
  const el = document.getElementById("our-process-3d");
  if (!el) return false;
  return el.getBoundingClientRect().bottom > window.innerHeight + 2;
}

export function useStoryActive(home: boolean) {
  const active = useSyncExternalStore(subscribe, snapshot, () => true);
  return home && active;
}
