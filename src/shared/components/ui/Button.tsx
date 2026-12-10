import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-blue-700 text-white shadow-xs shadow-blue-900/15 hover:bg-blue-800 active:scale-[0.99] focus-visible:ring-blue-600 disabled:bg-blue-300 disabled:shadow-none',
  secondary:
    'bg-white text-slate-700 border border-slate-300/90 shadow-2xs hover:bg-slate-50 hover:border-slate-400/80 active:scale-[0.99] focus-visible:ring-slate-500 disabled:bg-slate-100 disabled:text-slate-400',
  danger:
    'bg-red-600 text-white shadow-xs shadow-red-900/15 hover:bg-red-700 active:scale-[0.99] focus-visible:ring-red-600 disabled:bg-red-300 disabled:shadow-none',
  ghost:
    'bg-transparent text-slate-700 hover:bg-slate-100/90 hover:text-slate-900 focus-visible:ring-slate-500 disabled:text-slate-400',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-xs',
  md: 'px-4 py-2 text-sm',
};

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled,
  className = '',
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {loading && (
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
        />
      )}
      {children}
    </button>
  );
}
