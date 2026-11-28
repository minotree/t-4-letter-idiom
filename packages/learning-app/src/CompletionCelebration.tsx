import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';

// Keep the visual effect identical to the independent Toss implementation.
const colors = ['#facc15', '#2563eb', '#7c3aed', '#f97316', '#ec4899', '#10b981'];
const pieces = Array.from({ length: 72 }, (_, index) => ({
  '--confetti-color': colors[index % colors.length],
  '--confetti-start': `${15 + (index % 3) * 35}%`,
  '--confetti-x': `${((index * 37) % 91) - 45}vw`,
  '--confetti-rise': `-${55 + ((index * 19) % 41)}dvh`,
  '--confetti-end': `-${20 + ((index * 13) % 35)}dvh`,
  '--confetti-spin': `${((index * 97) % 1080) - 540}deg`,
  animationDelay: `${Math.floor(index / 24) * 320 + (index % 8) * 35}ms`,
  animationDuration: `${2400 + (index % 5) * 140}ms`,
  borderRadius: index % 3 === 0 ? '50%' : '2px',
  width: index % 4 === 0 ? '7px' : '10px',
  height: index % 4 === 0 ? '22px' : '10px',
} satisfies CSSProperties & Record<`--confetti-${string}`, string>));

export function useCompletionCelebration(active: boolean) {
  const [celebrating, setCelebrating] = useState(false);
  useEffect(() => { if (!active) setCelebrating(false); }, [active]);
  useEffect(() => {
    if (!celebrating) return;
    const timer = setTimeout(() => setCelebrating(false), 4500);
    return () => clearTimeout(timer);
  }, [celebrating]);
  return [celebrating && active, setCelebrating] as const;
}

export function CompletionCelebration() {
  const layer = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const menu = document.querySelector<HTMLElement>('.bottom-nav');
    if (!menu) return;
    // Includes the existing safe-area padding; refresh during viewport restoration.
    const measure = () => layer.current?.style.setProperty('--celebration-menu-height', `${Math.max(0, innerHeight - menu.getBoundingClientRect().top)}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(menu);
    window.addEventListener('resize', measure);
    window.visualViewport?.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
      window.visualViewport?.removeEventListener('resize', measure);
    };
  }, []);
  return <div ref={layer} className="completion-celebration" aria-hidden="true">
    {pieces.map((style, index) => <span key={index} className="completion-confetti-piece" style={style} />)}
  </div>;
}
