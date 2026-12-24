import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface RevealProps {
  children: ReactNode;
  className?: string;
  /** Optional stagger delay in milliseconds (keep small: 0–180ms). */
  delayMs?: number;
}

/**
 * Scroll-triggered subtle reveal that stays visible by default when
 * IntersectionObserver is unavailable (SEO/SSR/tests) or reduced motion is active.
 */
export function Reveal({ children, className = '', delayMs = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<'visible' | 'hidden'>(() => {
    if (typeof window === 'undefined') return 'visible';
    if (!('IntersectionObserver' in window)) return 'visible';
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return 'visible';
    return 'hidden';
  });

  useEffect(() => {
    if (state === 'visible') {
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setState('visible');
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState('visible');
          observer.disconnect();
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -32px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [state]);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={[
        'reveal-base',
        state === 'visible' ? 'reveal-visible' : 'reveal-hidden',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {children}
    </div>
  );
}
