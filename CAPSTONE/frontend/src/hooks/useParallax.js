import { useEffect } from 'react';
// Moves every [data-speed] element vertically as the page scrolls (rAF-throttled).
export default function useParallax() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = [...document.querySelectorAll('[data-speed]')];
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      els.forEach((el) => { el.style.transform = `translate3d(0, ${(y * parseFloat(el.dataset.speed)).toFixed(1)}px, 0)`; });
      ticking = false;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
}
