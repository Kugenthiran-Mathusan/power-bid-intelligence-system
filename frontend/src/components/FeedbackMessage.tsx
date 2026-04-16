type FeedbackType = 'success' | 'error' | 'info';

interface FeedbackMessageProps {
  message: string;
  type?: FeedbackType;
}

const config: Record<FeedbackType, { bg: string; border: string; color: string; icon: string }> = {
  success: {
    bg: 'var(--accent-green-bg)',
    border: 'rgba(34,197,94,0.3)',
    color: 'var(--accent-green)',
    icon: '✓',
  },
  error: {
    bg: 'var(--accent-red-bg)',
    border: 'rgba(239,68,68,0.3)',
    color: 'var(--accent-red)',
    icon: '✕',
  },
  info: {
    bg: 'var(--accent-blue-bg)',
    border: 'rgba(59,130,246,0.3)',
    color: 'var(--accent-blue)',
    icon: 'ℹ',
  },
};

export default function FeedbackMessage({ message, type = 'info' }: FeedbackMessageProps) {
  const c = config[type];
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 16,
        padding: '10px 16px',
        borderRadius: 'var(--radius-md)',
        background: c.bg,
        border: `1px solid ${c.border}`,
        fontSize: '13px',
        color: c.color,
        fontWeight: 500,
      }}
    >
      <span style={{ fontWeight: 700, fontSize: '15px', lineHeight: 1 }}>{c.icon}</span>
      {message}
    </div>
  );
}
