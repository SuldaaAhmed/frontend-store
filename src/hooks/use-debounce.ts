import * as React from "react";

import { DEBOUNCE_DELAY } from "@/lib/constants";

/** Returns a debounced copy of `value` that updates after `delay` ms of inactivity. */
export function useDebounce<T>(value: T, delay: number = DEBOUNCE_DELAY): T {
  const [debounced, setDebounced] = React.useState<T>(value);

  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
