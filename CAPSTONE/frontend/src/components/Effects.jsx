import { useEffect, useState } from 'react';
// Global micro-interactions: scroll progress bar + button ripple (event delegation, no per-button code).
export default function Effects() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      setP(h.scrollHeight > h.clientHeight ? h.scrollTop / (h.scrollHeight - h.clientHeight) : 0);
    };
    const onDown = (e) => {
      const btn = e.target.closest('.btn');
      if (!btn || btn.disabled) return;
      const r = btn.getBoundingClientRect();
      const s = document.createElement('span');
      s.className = 'ripple';
      s.style.left = `${e.clientX - r.left}px`; s.style.top = `${e.clientY - r.top}px`;
      btn.appendChild(s);
      setTimeout(() => s.remove(), 650);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointerdown', onDown);
    return () => { window.removeEventListener('scroll', onScroll); document.removeEventListener('pointerdown', onDown); };
  }, []);
  return <div className="progress" style={{ transform: `scaleX(${p})` }} />;
}
