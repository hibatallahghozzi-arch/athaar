import { useEffect, useState } from "react";
import { AppText, type AppTextProps } from "./AppText";
import { useReduceMotion } from "./useReduceMotion";

/** Counts from 0 to `to` (ease-out). Shows the final value at once when reduce-motion is on. */
export function CountUp({ to, delay = 0, duration = 900, ...text }: { to: number; delay?: number; duration?: number } & AppTextProps) {
  const reduce = useReduceMotion();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const start = Date.now() + delay;
    const tick = () => {
      const p = Math.min(Math.max((Date.now() - start) / duration, 0), 1);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, delay, duration, reduce]);
  // The accessible value is the final number, never an intermediate frame.
  return <AppText {...text} accessibilityLabel={String(to)}>{reduce ? to : n}</AppText>;
}
