import { useRef, useEffect, useState } from "react";

/**
 * Returns animation variants for card transitions based on direction.
 * @param direction -1 for previous, 1 for next, 0 for random/neutral
 */
export function useCardTransition(direction: number) {
  // Responsive vertical offset: 18% of viewport height, min 60, max 160
  const getOffset = () => {
    if (typeof window !== "undefined" && window.innerHeight) {
      return Math.max(60, Math.min(0.18 * window.innerHeight, 160));
    }
    return 120;
  };
  const [offset, setOffset] = useState(getOffset());

  useEffect(() => {
    const handleResize = () => setOffset(getOffset());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return {
    initial: {
      y: direction === 0 ? 0 : direction > 0 ? offset : -offset,
      opacity: 0,
      scale: 1,
    },
    animate: {
      y: 0,
      opacity: 1,
      scale: 1,
      transition: {
        type: "spring" as const,
        stiffness: 180,
        damping: 28,
        duration: 0.54,
      },
    },
    exit: {
      y: direction === 0 ? 0 : direction > 0 ? -offset : offset,
      opacity: 0,
      scale: 1,
      transition: { duration: 0.32 },
    },
  };
}

/**
 * Helper to track previous value (for direction detection)
 */
export function usePrevious<T>(value: T): T | undefined {
  const ref = useRef<T | undefined>(undefined);
  const [prev, setPrev] = useState<T | undefined>(undefined);
  useEffect(() => {
    setPrev(ref.current);
    ref.current = value;
  }, [value]);
  return prev;
}
