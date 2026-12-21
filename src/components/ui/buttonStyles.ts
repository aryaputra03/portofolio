export type ButtonVariant = 'primary' | 'secondary' | 'ghost';

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 rounded-[6px] px-5 py-2.5 text-[13px] font-semibold leading-none transition-opacity cursor-pointer disabled:cursor-not-allowed disabled:opacity-60';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-gradient-primary border-[1.5px] border-transparent text-white hover:opacity-95',
  secondary:
    'border-[1.5px] border-border-secondary-btn bg-transparent text-text-primary hover:bg-bg-surface-alt',
  ghost:
    'border-[1.5px] border-transparent bg-transparent text-text-nav hover:bg-bg-surface-alt hover:text-white',
};

export function buttonClasses(variant: ButtonVariant = 'secondary', className = ''): string {
  return [BASE_CLASSES, VARIANT_CLASSES[variant], className].filter(Boolean).join(' ');
}
