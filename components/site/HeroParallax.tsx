'use client';

import { useEffect } from 'react';

/**
 * Hero-only motion: a gentle pointer parallax on the portrait plus a
 * scroll-linked drift, both written to CSS custom properties so the actual
 * movement stays in the stylesheet. Disabled for reduced-motion and on
 * coarse pointers (touch), where it would just cost frames.
 */
export default function HeroParallax() {
  useEffect(() => {
    const portrait = document.querySelector<HTMLElement>('.portrait-frame--hero');
    if (!portrait) return;
    let hold: ReturnType<typeof setTimeout>;
    let fallback: ReturnType<typeof setTimeout>;
    let started = false;
    const reveal = () => {
      if (started) return;
      started = true;
      portrait.dataset.colour = 'mono';
      hold = setTimeout(() => { portrait.dataset.colour = 'colour'; }, 150);
    };
    portrait.dataset.colour = 'mono';
    window.addEventListener('hh:intro-complete', reveal);
    if (document.documentElement.dataset.intro === 'complete') reveal();
    fallback = setTimeout(reveal, 4500);
    return () => {
      clearTimeout(hold); clearTimeout(fallback);
      window.removeEventListener('hh:intro-complete', reveal);
      delete portrait.dataset.colour;
    };
  }, []);

  useEffect(() => {
    const stage = document.querySelector<HTMLElement>('[data-hero-stage]');
    if (!stage) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;

    const apply = () => {
      raf = 0;
      stage.style.setProperty('--px', tx.toFixed(3));
      stage.style.setProperty('--py', ty.toFixed(3));
    };

    const onMove = (e: PointerEvent) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      tx = (e.clientX / w - 0.5) * 2;
      ty = (e.clientY / h - 0.5) * 2;
      if (!raf) raf = window.requestAnimationFrame(apply);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  return null;
}
