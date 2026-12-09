import { useEffect, useState } from 'react';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const canAnimate = () => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && typeof requestAnimationFrame === 'function';

// Animates a number from 0 to `target` with requestAnimationFrame (browser animation API).
// Skips the animation for people who ask for reduced motion.
export function useCountUp(target, duration = 1000) {
  const [value, setValue] = useState(() => (canAnimate() && !prefersReducedMotion() ? 0 : target));

  useEffect(() => {
    if (!canAnimate() || prefersReducedMotion()) {
      setValue(target);
      return undefined;
    }
    let frame;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      setValue(Math.round((1 - Math.pow(1 - progress, 3)) * target)); // ease-out cubic
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}
