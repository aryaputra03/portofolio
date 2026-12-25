export function isStaticMode(): boolean {
  return import.meta.env.VITE_STATIC_MODE === 'true';
}
