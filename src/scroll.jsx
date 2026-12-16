import { useEffect } from 'react';
import Lenis from 'lenis';

/**
 * Port of `_app`'s Lenis wrapper (`e$` + `eq`):
 *
 *   <Lenis root options={{ duration: 1, wheelMultiplier: 0.5 }}>
 *
 * With `root`, Lenis drives the real window scroll position, so
 * framer-motion's `useScroll()` (what the page actually reads) stays in sync.
 * That is exactly how the original composes the two libraries.
 */
export function ScrollProvider({ children }) {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1,
      wheelMultiplier: 0.5,
      smoothWheel: true,
      autoRaf: false,
    });

    let raf;
    const loop = (time) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, []);

  return children;
}

/** `tM` from `_app`: scroll an element into view with a top offset. */
export function scrollToId(id, offset = 100) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: top - offset, behavior: 'smooth' });
}
