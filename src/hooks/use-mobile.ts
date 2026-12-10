"use client";

import * as React from "react";

const DESKTOP_BREAKPOINT = 1024; // Tailwind's lg breakpoint.

function getServerSnapshot(): boolean {
  return false;
}

/** The viewport for client interactions. Use CSS breakpoints for layout. */
export function useIsMobile(breakpoint: number = DESKTOP_BREAKPOINT): boolean {
  const mediaQuery = "(width < " + breakpoint + "px)";
  const subscribe = React.useCallback((onChange: () => void) => {
    const query = window.matchMedia(mediaQuery);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [mediaQuery]);
  const getSnapshot = React.useCallback(() => window.matchMedia(mediaQuery).matches, [mediaQuery]);

  return React.useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
