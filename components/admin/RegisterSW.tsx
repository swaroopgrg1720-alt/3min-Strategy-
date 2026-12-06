"use client";

import { useEffect } from "react";

/** Registers the minimal service worker that lets the admin chat be installed. Failures are silent. */
export function RegisterSW() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch(() => { /* not critical */ });
  }, []);
  return null;
}
