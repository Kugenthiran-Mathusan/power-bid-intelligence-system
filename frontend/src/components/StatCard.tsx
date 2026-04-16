import React from 'react';

type AccentColor = 'blue' | 'green' | 'amber' | 'red' | 'none';

interface StatCardProps {
  title: string;
  value: number | string;
  accent?: AccentColor;
  icon?: React.ReactNode;
}

const accentMap: Record<AccentColor, { color: string; glow: string; border: string }> = {
  blue:  { color: 'var(--accent-blue)',  glow: 'var(--glow-blue)',  border: 'rgba(59,130,246,0.25)' },
  green: { color: 'var(--accent-green)', glow: 'var(--glow-green)', border: 'rgba(34,197,94,0.25)' },
  amber: { color: 'var(--accent-amber)', glow: 'var(--glow-amber)', border: 'rgba(245,158,11,0.25)' },
  red:   { color: 'var(--accent-red)',   glow: 'var(--glow-red)',   border: 'rgba(239,68,68,0.25)' },
  none:  { color: 'var(--text-primary)', glow: 'none',              border: 'var(--border)' },
};

export default function StatCard({ title, value, accent = 'none', icon }: StatCardProps) {
  const a = accentMap[accent];
  return (
    <div
      style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-lg)',
        padding: '20px 24px',
        border: `1px solid ${a.border}`,
        flex: 1,
        minWidth: 0,
        transition: 'box-shadow var(--transition-normal), transform var(--transition-normal)',
        cursor: 'default',
        position: 'relative',
        overflow: 'hidden',
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = a.glow;
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(-2px)';
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.boxShadow = 'none';
        (e.currentTarget as HTMLDivElement).style.transform = 'translateY(0)';
      }}
    >
      {/* Subtle top accent bar */}
      {accent !== 'none' && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: a.color,
            opacity: 0.6,
          }}
        />
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ minWidth: 0 }}>
          <p
            style={{
              margin: 0,
              fontSize: '11px',
              fontWeight: 600,
              color: 'var(--text-muted)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              fontFamily: 'var(--font-body)',
            }}
          >
            {title}
          </p>
          <h2
            style={{
              marginTop: 8,
              marginBottom: 0,
              fontSize: '2rem',
              fontWeight: 700,
              fontFamily: 'var(--font-heading)',
              color: accent !== 'none' ? a.color : 'var(--text-primary)',
              lineHeight: 1,
            }}
          >
            {value}
          </h2>
        </div>
        {icon && (
          <div
            style={{
              color: accent !== 'none' ? a.color : 'var(--text-muted)',
              opacity: 0.7,
              flexShrink: 0,
              marginTop: 2,
            }}
          >
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}
