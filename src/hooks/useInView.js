import { useEffect, useRef, useState } from 'react';

/**
 * Faithful port of the site's react-intersection-observer usage:
 * `useInView({ threshold, triggerOnce: true })`
 */
export function useInView({ threshold = 0, triggerOnce = false, rootMargin = '0px' } = {}) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          if (triggerOnce) io.disconnect();
        } else if (!triggerOnce) {
          setInView(false);
        }
      },
      { threshold, rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold, triggerOnce, rootMargin]);

  return { ref, inView };
}
