import { useCallback, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { Card, type CardVariant } from '@/components/ui/Card';

export interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  interactive?: boolean;
  children: ReactNode;
}

/**
 * Bento Card enhanced with a GPU-friendly cursor-tracking spotlight gradient.
 * Writes directly to CSS custom properties so React never re-renders on pointermove.
 */
export function SpotlightCard({
  variant = 'default',
  interactive = true,
  className = '',
  onMouseMove,
  children,
  ...props
}: SpotlightCardProps) {
  const handleMouseMove = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
      onMouseMove?.(event);
    },
    [onMouseMove],
  );

  return (
    <Card
      variant={variant}
      onMouseMove={handleMouseMove}
      className={['spotlight-surface', interactive ? 'bento-card-hover' : '', className]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </Card>
  );
}
