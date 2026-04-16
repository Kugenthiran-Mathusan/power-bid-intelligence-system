import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type BtnVariant = 'primary' | 'success' | 'danger' | 'ghost' | 'amber';

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant;
  size?: 'sm' | 'md';
  loading?: boolean;
  children: ReactNode;
}

const base: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  border: 'none',
  borderRadius: 8,
  fontFamily: 'var(--font-body)',
  fontWeight: 600,
  cursor: 'pointer',
  whiteSpace: 'nowrap',
  transition: 'opacity 150ms ease, box-shadow 150ms ease, transform 150ms ease',
  outline: 'none',
};

const sizes: Record<'sm' | 'md', React.CSSProperties> = {
  sm: { fontSize: 12, padding: '5px 12px', borderRadius: 6 },
  md: { fontSize: 13, padding: '8px 18px', borderRadius: 8 },
};

const variants: Record<BtnVariant, React.CSSProperties> = {
  primary: {
    background: '#3b82f6',
    color: '#fff',
    boxShadow: '0 0 0 0 rgba(59,130,246,0)',
  },
  success: {
    background: 'rgba(34,197,94,0.15)',
    color: '#86efac',
    border: '1px solid rgba(34,197,94,0.3)',
  },
  danger: {
    background: 'rgba(239,68,68,0.13)',
    color: '#fca5a5',
    border: '1px solid rgba(239,68,68,0.3)',
  },
  amber: {
    background: 'rgba(245,158,11,0.13)',
    color: '#fcd34d',
    border: '1px solid rgba(245,158,11,0.3)',
  },
  ghost: {
    background: 'rgba(255,255,255,0.05)',
    color: '#94a3b8',
    border: '1px solid rgba(255,255,255,0.1)',
  },
};

const hoverVariants: Record<BtnVariant, React.CSSProperties> = {
  primary: { background: '#2563eb', boxShadow: '0 0 12px rgba(59,130,246,0.4)' },
  success: { background: 'rgba(34,197,94,0.25)', color: '#bbf7d0' },
  danger:  { background: 'rgba(239,68,68,0.22)',  color: '#fecaca' },
  amber:   { background: 'rgba(245,158,11,0.22)', color: '#fde68a' },
  ghost:   { background: 'rgba(255,255,255,0.10)', color: '#cbd5e1' },
};

export default function Btn({
  variant = 'ghost',
  size = 'md',
  loading = false,
  disabled,
  children,
  style,
  onMouseEnter,
  onMouseLeave,
  ...rest
}: BtnProps) {
  const isDisabled = disabled || loading;

  return (
    <button
      {...rest}
      disabled={isDisabled}
      style={{
        ...base,
        ...sizes[size],
        ...variants[variant],
        opacity: isDisabled ? 0.5 : 1,
        cursor: isDisabled ? 'not-allowed' : 'pointer',
        ...style,
      }}
      onMouseEnter={e => {
        if (!isDisabled) {
          Object.assign((e.currentTarget as HTMLButtonElement).style, hoverVariants[variant]);
        }
        onMouseEnter?.(e);
      }}
      onMouseLeave={e => {
        if (!isDisabled) {
          Object.assign((e.currentTarget as HTMLButtonElement).style, variants[variant]);
        }
        onMouseLeave?.(e);
      }}
    >
      {loading ? (
        <>
          <span
            style={{
              width: 12, height: 12,
              borderRadius: '50%',
              border: '2px solid currentColor',
              borderTopColor: 'transparent',
              display: 'inline-block',
              animation: 'spin 0.7s linear infinite',
            }}
          />
          {children}
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </>
      ) : children}
    </button>
  );
}
