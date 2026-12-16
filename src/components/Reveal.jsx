import { cloneElement, useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { useInView } from '../hooks/useInView';

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Port of `Y` in pages/index — the line-mask reveal.
 *
 * Decompiled original (verbatim):
 *
 *   let n = useMediaQuery("(min-width: 1350px)");
 *   let i = useRef(null);
 *   let s = cloneElement(a, { ref: i, className: `${a.props.className || ""} opacity-0` });
 *   useLayoutEffect(() => {
 *     if (!n || !i.current || !t.start) return;
 *     let e = new SplitText(i.current, { type: "lines", linesClass: "split-child" });
 *     let a = new SplitText(i.current, { type: "lines", linesClass: t.linesClass || "split-parent" });
 *     gsap.set(i.current, { opacity: 1, yPercent: 0 });
 *     gsap.from(i.current, { yPercent: 100, ease: "power4.out", duration: 1.2, stagger: 0, delay: t.delay || 0 });
 *     gsap.from(e.lines, {
 *       yPercent: 100, ease: "power4.out", duration: 1.2, stagger: 0.1,
 *       delay: t.delay || 0, opacity: 0,
 *       ...(t.scroll ? { scrollTrigger: { trigger: i.current, start: "top 80%",
 *            toggleActions: "play none none none", once: t.once === undefined || t.once } } : {}),
 *     });
 *     return () => { e.revert(); a.revert(); ScrollTrigger.getAll().forEach(x => x.kill()); };
 *   }, { scope: i, dependencies: [t.start, i, n] });
 *
 * Two details matter for fidelity:
 *  - the mask class (`mask-text-h1|h2|h3`) is applied to the *outer* split, which gives the
 *    fixed-height clipping box, and the inner `split-child` lines slide up inside it;
 *  - the whole thing re-runs whenever `start` flips, so scroll windows replay their
 *    reveal each time they re-enter (that is what `once: false` means on the page).
 */
export function Reveal({ options = {}, children }) {
  const wide = useMediaQuery('(min-width: 1350px)');
  const ref = useRef(null);
  const child = cloneElement(children, {
    ref,
    className: `${children.props.className || ''} opacity-0`,
  });

  const { start, scroll, delay, linesClass, once } = options;

  useEffect(() => {
    const el = ref.current;
    if (!wide || !el || !start) return;

    let lines;
    let parent;
    const ctx = gsap.context(() => {
      lines = new SplitText(el, { type: 'lines', linesClass: 'split-child' });
      parent = new SplitText(el, { type: 'lines', linesClass: linesClass || 'split-parent' });

      gsap.set(el, { opacity: 1, yPercent: 0 });
      gsap.from(el, { yPercent: 100, ease: 'power4.out', duration: 1.2, stagger: 0, delay: delay || 0 });

      gsap.from(lines.lines, {
        yPercent: 100,
        ease: 'power4.out',
        duration: 1.2,
        stagger: 0.1,
        delay: delay || 0,
        opacity: 0,
        ...(scroll
          ? {
              scrollTrigger: {
                trigger: el,
                start: 'top 80%',
                toggleActions: 'play none none none',
                once: once === undefined ? true : once,
              },
            }
          : {}),
      });
    }, el);

    return () => {
      try {
        lines?.revert();
        parent?.revert();
      } catch (e) {
        /* SplitText already reverted */
      }
      ctx.revert();
    };
  }, [start, scroll, delay, linesClass, once, wide]);

  return child;
}

/**
 * Port of `J` in pages/index:
 *   <div ref className={"opacity-0 transition duration-[900ms] " + (inView && "opacity-100")}
 *        style={{ transitionDelay: `${delay}ms` }}>
 */
export function FadeIn({ delay = 0, threshold, children, className = '' }) {
  const { ref, inView } = useInView({ threshold: threshold || 0, triggerOnce: true });
  return (
    <div
      ref={ref}
      className={`opacity-0 transition duration-[900ms] ${inView ? 'opacity-100' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
