import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

const CONTROL_CLASSES =
  'w-full min-h-[44px] box-border rounded-[8px] border border-border-control bg-bg-input px-3.5 py-2.5 text-[14.5px] text-text-primary transition-[border-color,box-shadow,background-color] duration-150 placeholder:text-text-muted/75 hover:border-border-placeholder focus:border-brand-cobalt focus:shadow-[0_0_0_3px_rgba(37,99,235,0.2)] focus:outline-none aria-invalid:border-brand-rose aria-invalid:focus:shadow-[0_0_0_3px_rgba(248,113,113,0.2)]';

export interface FieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}

export function Field({ id, label, hint, error, children, className = '' }: FieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={['flex flex-col gap-1.5', className].filter(Boolean).join(' ')}>
      <label htmlFor={id} className="text-[13.5px] font-semibold text-text-primary">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={hintId} className="font-mono text-[11.5px] text-text-muted tabular-nums">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-[12.5px] font-medium text-brand-rose">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Input({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={[CONTROL_CLASSES, className].filter(Boolean).join(' ')} {...props} />;
}

export function Textarea({
  className = '',
  ...props
}: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={[CONTROL_CLASSES, className].filter(Boolean).join(' ')} {...props} />;
}

export function Select({ className = '', ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={[CONTROL_CLASSES, className].filter(Boolean).join(' ')} {...props} />;
}
