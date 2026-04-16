interface LoadingProps {
  rows?: number;
  compact?: boolean;
}

function SkeletonRow({ height = 80 }: { height?: number }) {
  return (
    <div
      className="skeleton"
      style={{
        height,
        borderRadius: 'var(--radius-lg)',
        marginBottom: 10,
      }}
    />
  );
}

export default function Loading({ rows = 4, compact = false }: LoadingProps) {
  if (compact) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 0', color: 'var(--text-muted)', fontSize: '13px' }}>
        <span
          style={{
            width: 16,
            height: 16,
            borderRadius: '50%',
            border: '2px solid var(--border-light)',
            borderTopColor: 'var(--accent-blue)',
            display: 'inline-block',
            animation: 'spin 0.7s linear infinite',
          }}
        />
        Loading…
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={{ padding: '4px 0' }}>
      {Array.from({ length: rows }).map((_, i) => (
        <SkeletonRow key={i} height={i === 0 ? 48 : 80} />
      ))}
    </div>
  );
}
