import { useId } from 'react';

export interface BrandLogoProps {
  variant?: 'full' | 'mark';
  theme?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: 'h-8 w-8', title: 'text-sm', subtitle: 'text-[11px]' },
  md: { icon: 'h-9 w-9', title: 'text-sm', subtitle: 'text-[11px]' },
  lg: { icon: 'h-11 w-11', title: 'text-base', subtitle: 'text-xs' },
} as const;

export function BrandLogo({
  variant = 'full',
  theme = 'dark',
  size = 'md',
  className = '',
}: BrandLogoProps) {
  const uid = useId().replace(/:/g, '');
  const bgGradientId = `fc-bg-${uid}`;
  const arcGradientId = `fc-arc-${uid}`;
  const styles = SIZE_MAP[size];

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <svg
        role="img"
        aria-label="Logotipo Fábrica Calibração"
        viewBox="0 0 64 64"
        fill="none"
        className={`${styles.icon} shrink-0 drop-shadow-xs`}
      >
        <defs>
          <linearGradient id={bgGradientId} x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1e3a8a" />
            <stop offset="55%" stopColor="#2563eb" />
            <stop offset="100%" stopColor="#0891b2" />
          </linearGradient>
          <linearGradient id={arcGradientId} x1="16" y1="44" x2="48" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#93c5fd" />
            <stop offset="60%" stopColor="#e0f2fe" />
            <stop offset="100%" stopColor="#34d399" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#${bgGradientId})`} />
        <rect
          x="3"
          y="3"
          width="58"
          height="58"
          rx="14"
          stroke="#ffffff"
          strokeOpacity="0.2"
          strokeWidth="1.5"
        />
        <path
          d="M17.5 43.5 A18 18 0 1 1 46.5 43.5"
          stroke={`url(#${arcGradientId})`}
          strokeWidth="3.75"
          strokeLinecap="round"
        />
        <line x1="32" y1="12.5" x2="32" y2="16.5" stroke="#e0f2fe" strokeWidth="2.2" strokeLinecap="round" />
        <line x1="16.5" y1="24" x2="20" y2="25.8" stroke="#bfdbfe" strokeWidth="2" strokeLinecap="round" />
        <line x1="47.5" y1="24" x2="44" y2="25.8" stroke="#6ee7b7" strokeWidth="2" strokeLinecap="round" />
        <path d="M32 36 L42.5 23.5" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="32" cy="36" r="4.5" fill="#ffffff" />
        <circle cx="32" cy="36" r="2" fill="#1d4ed8" />
        <line
          x1="22"
          y1="48"
          x2="42"
          y2="48"
          stroke="#bae6fd"
          strokeOpacity="0.7"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="47.5" cy="18.5" r="3" fill="#34d399" />
      </svg>

      {variant === 'full' && (
        <div className="min-w-0 leading-tight">
          <p
            className={`truncate font-bold tracking-tight ${styles.title} ${
              theme === 'dark' ? 'text-white' : 'text-slate-900'
            }`}
          >
            Fábrica Calibração
          </p>
          <p
            className={`truncate font-medium ${styles.subtitle} ${
              theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
            }`}
          >
            Gestão Metrológica
          </p>
        </div>
      )}
    </div>
  );
}
