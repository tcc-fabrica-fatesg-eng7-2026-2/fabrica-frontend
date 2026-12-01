export interface SpinnerProps {
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_MAP = {
  sm: 'h-4 w-4 border-2',
  md: 'h-6 w-6 border-2',
  lg: 'h-9 w-9 border-3',
};

export function Spinner({ label = 'Carregando...', size = 'md' }: SpinnerProps) {
  return (
    <div role="status" aria-live="polite" className="inline-flex items-center gap-2.5 text-sm text-slate-600">
      <span
        aria-hidden="true"
        className={`animate-spin rounded-full border-blue-700 border-t-transparent ${SIZE_MAP[size]}`}
      />
      <span>{label}</span>
    </div>
  );
}
