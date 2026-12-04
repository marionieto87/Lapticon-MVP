"use client";

import { useEffect } from "react";

// Registers /sw.js in production browsers. Skipped inside a native shell (Capacitor),
// where the store app handles loading and caching itself.
export function RegisterServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    if ((window as unknown as { Capacitor?: unknown }).Capacitor) return;
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
  }, []);
  return null;
}
