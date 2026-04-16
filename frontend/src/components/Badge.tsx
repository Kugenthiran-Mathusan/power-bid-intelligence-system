export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'default';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
}

const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
  success: {
    background: 'var(--accent-green-bg)',
    color: 'var(--accent-green)',
    border: '1px solid rgba(34,197,94,0.3)',
  },
  warning: {
    background: 'var(--accent-amber-bg)',
    color: 'var(--accent-amber)',
    border: '1px solid rgba(245,158,11,0.3)',
  },
  danger: {
    background: 'var(--accent-red-bg)',
    color: 'var(--accent-red)',
    border: '1px solid rgba(239,68,68,0.3)',
  },
  info: {
    background: 'var(--accent-blue-bg)',
    color: 'var(--accent-blue)',
    border: '1px solid rgba(59,130,246,0.3)',
  },
  neutral: {
    background: 'rgba(143,163,192,0.08)',
    color: 'var(--text-secondary)',
    border: '1px solid var(--border)',
  },
  default: {
    background: 'rgba(143,163,192,0.08)',
    color: 'var(--text-primary)',
    border: '1px solid var(--border-light)',
  },
};

export default function Badge({ label, variant = 'default', size = 'md' }: BadgeProps) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: size === 'sm' ? '2px 8px' : '3px 10px',
        borderRadius: 'var(--radius-pill)',
        fontSize: size === 'sm' ? '11px' : '12px',
        fontWeight: 600,
        lineHeight: 1.5,
        letterSpacing: '0.02em',
        whiteSpace: 'nowrap',
        fontFamily: 'var(--font-body)',
        ...variantStyles[variant],
      }}
    >
      {label}
    </span>
  );
}
