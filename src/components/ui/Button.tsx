import type { ButtonHTMLAttributes } from 'react';

const VARIANTS = {
  primary: 'bg-ink text-parchment hover:bg-ink-soft disabled:bg-muted/40 disabled:text-paper',
  secondary:
    'border border-ink/30 bg-paper text-ink hover:border-ink disabled:text-muted disabled:border-rule',
  quiet: 'text-ink underline-offset-4 hover:underline disabled:text-muted',
} as const;

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof VARIANTS };

export function Button({ variant = 'primary', className = '', type = 'button', ...rest }: Props) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed ${VARIANTS[variant]} ${className}`}
      {...rest}
    />
  );
}
