import { useEffect, useRef, useState } from 'react';

// IntersectionObserver wrapper: tells us when an element has scrolled into view (once).
// Falls back to "visible" where the browser lacks IntersectionObserver (e.g. tests).
export function useInView(threshold = 0.15) {
  const ref = useRef(null);
  const [inView, setInView] = useState(typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold]);

  return [ref, inView];
}
