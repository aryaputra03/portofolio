export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

const BASE_CLASSES =
  'inline-flex min-h-[40px] items-center justify-center gap-2 rounded-[8px] px-4 py-2.5 text-[13px] font-semibold leading-none tracking-[-0.01em] transition-[background-color,border-color,color,transform] duration-150 ease-out cursor-pointer touch-manipulation active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'btn-sheen bg-brand-cobalt border border-transparent text-white shadow-[0_1px_0_0_rgba(255,255,255,0.14)_inset] hover:bg-brand-cobalt-hover hover:shadow-[0_6px_20px_-6px_rgba(37,99,235,0.55)]',
  secondary:
    'border border-border-control bg-bg-surface text-text-primary hover:border-border-secondary-btn hover:bg-bg-surface-alt',
  ghost:
    'border border-transparent bg-transparent text-text-nav hover:bg-bg-surface-alt hover:text-white',
};

export function buttonClasses(variant: ButtonVariant = 'secondary', className = ''): string {
  return [BASE_CLASSES, VARIANT_CLASSES[variant], className].filter(Boolean).join(' ');
}
