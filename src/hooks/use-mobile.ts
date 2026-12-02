"use client";

import * as React from "react";

import { isBrowser } from "@/lib/utils";

const DESKTOP_BREAKPOINT = 1024; // `lg` — sidebar becomes visible

/** True when the viewport is narrower than the desktop breakpoint. */
export function useIsMobile(breakpoint: number = DESKTOP_BREAKPOINT): boolean {
  const [isMobile, setIsMobile] = React.useState<boolean>(() =>
    isBrowser() ? window.innerWidth < breakpoint : false,
  );

  React.useEffect(() => {
    if (!isBrowser()) return;
    const query = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const onChange = (event: MediaQueryListEvent | MediaQueryList) => setIsMobile(event.matches);
    onChange(query);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, [breakpoint]);

  return isMobile;
}
