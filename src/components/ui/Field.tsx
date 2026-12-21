import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from 'react';

const CONTROL_CLASSES =
  'w-full box-border rounded-[6px] border-[1.5px] border-border-control bg-bg-input px-3 py-2.5 text-[14px] text-text-primary placeholder:text-text-muted/80 aria-invalid:border-brand-rose';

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
      <label htmlFor={id} className="font-semibold text-text-primary">
        {label}
      </label>
      {children}
      {hint ? (
        <p id={hintId} className="text-[12px] text-text-muted">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-[12px] font-medium text-brand-rose">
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
