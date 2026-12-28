import { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hoverLabel, setHoverLabel] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduced) return;

    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const target = e.target as HTMLElement | null;
      if (!target) return;
      const interactive = target.closest('a, button, [data-cursor]');
      if (interactive) {
        setHoverLabel(interactive.getAttribute('data-cursor') || '');
      } else {
        setHoverLabel(null);
      }
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  if (!enabled) return null;

  const isExpanded = hoverLabel !== null;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className="fixed top-0 left-0 z-50 pointer-events-none hidden lg:flex items-center justify-center transition-[width,height,background-color,border-color] duration-200"
      style={{
        width: isExpanded ? (hoverLabel ? '72px' : '38px') : '14px',
        height: isExpanded ? (hoverLabel ? '72px' : '38px') : '14px',
        borderRadius: '9999px',
        border: isExpanded ? '1px solid rgba(141, 91, 52, 0.85)' : '1px solid rgba(141, 91, 52, 0.5)',
        backgroundColor: hoverLabel ? 'rgba(26, 24, 22, 0.85)' : 'transparent',
      }}
    >
      {hoverLabel && (
        <span className="text-[10px] font-medium tracking-[0.14em] uppercase text-[#F6F3EC]">
          {hoverLabel}
        </span>
      )}
    </div>
  );
}
