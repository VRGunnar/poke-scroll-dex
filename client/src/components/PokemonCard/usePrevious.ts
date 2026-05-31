import { useRef } from "react";

/**
 * Tracks the previous value for comparison.
 */
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T>();
  const prev = ref.current;
  if (ref.current !== value) ref.current = value;
  return prev;
}
