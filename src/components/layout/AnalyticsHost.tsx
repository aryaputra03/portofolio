import { useEffect, useState, type ComponentType } from 'react';

// Defer privacy-first analytics until after initial render in production (NFR-11, bundle-defer-third-party).
export function AnalyticsHost() {
  const [AnalyticsComp, setAnalyticsComp] = useState<ComponentType | null>(null);

  useEffect(() => {
    if (!import.meta.env.PROD) {
      return;
    }

    let cancelled = false;
    import('@vercel/analytics/react')
      .then((mod) => {
        if (!cancelled) {
          setAnalyticsComp(() => mod.Analytics);
        }
      })
      .catch(() => {
        // Ignore analytics load failure (e.g. ad blockers).
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return AnalyticsComp ? <AnalyticsComp /> : null;
}
