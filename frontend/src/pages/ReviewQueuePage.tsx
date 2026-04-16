import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getOpportunities, updateOpportunityStatus } from '../api/opportunities';
import MainLayout from '../layouts/MainLayout';
import type { OpportunityItem } from '../types/opportunity';

// ─── helpers ────────────────────────────────────────────────────────────────

function pct(score: number) {
  return `${Math.round(Math.min(Math.max(score ?? 0, 0), 1) * 100)}%`;
}

function matchBorderColor(label: string) {
  const l = label?.toLowerCase();
  if (l?.includes('high'))   return '#22c55e';
  if (l?.includes('medium')) return '#f59e0b';
  return '#3d4f6e';
}

function matchBadgeStyle(label: string): React.CSSProperties {
  const l = label?.toLowerCase();
  if (l?.includes('high'))   return { background: 'rgba(34,197,94,0.15)',   color: '#86efac' };
  if (l?.includes('medium')) return { background: 'rgba(245,158,11,0.15)',  color: '#fcd34d' };
  return                            { background: 'rgba(100,116,139,0.15)', color: '#94a3b8' };
}

function urgencyBadgeStyle(urgency: string): React.CSSProperties {
  switch (urgency?.toLowerCase()) {
    case 'urgent':   return { background: 'rgba(239,68,68,0.15)',   color: '#fca5a5' };
    case 'upcoming': return { background: 'rgba(245,158,11,0.15)',  color: '#fcd34d' };
    case 'safe':     return { background: 'rgba(59,130,246,0.15)',  color: '#93c5fd' };
    default:         return { background: 'rgba(100,116,139,0.15)', color: '#94a3b8' };
  }
}

function scoreTextColor(score: number) {
  if (score >= 0.8) return '#86efac';
  if (score >= 0.6) return '#fcd34d';
  if (score >= 0.4) return '#93c5fd';
  return '#94a3b8';
}

// ─── Toast ──────────────────────────────────────────────────────────────────

interface ToastMsg { text: string; color: string; bg: string; border: string; }

function Toast({ toast }: { toast: ToastMsg | null }) {
  if (!toast) return null;
  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        padding: '12px 20px',
        borderRadius: 10,
        fontSize: 13,
        fontWeight: 600,
        color: toast.color,
        background: toast.bg,
        border: `1px solid ${toast.border}`,
        zIndex: 999,
        boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
        animation: 'toastIn 200ms ease',
        pointerEvents: 'none',
      }}
    >
      {toast.text}
      <style>{`
        @keyframes toastIn {
          from { opacity: 0; transform: translateY(8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

// ─── Skeleton ────────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div
      style={{
        background: '#101828',
        border: '1px solid rgba(255,255,255,0.07)',
        borderLeft: '4px solid rgba(255,255,255,0.07)',
        borderRadius: 14,
        padding: '20px 24px',
        marginBottom: 12,
        display: 'flex',
        gap: 20,
        animation: 'pulse 1.5s ease-in-out infinite',
      }}
    >
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }
      `}</style>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ height: 16, width: '60%', background: 'rgba(255,255,255,0.07)', borderRadius: 6 }} />
        <div style={{ height: 12, width: '30%', background: 'rgba(255,255,255,0.05)', borderRadius: 6 }} />
        <div style={{ height: 12, width: '80%', background: 'rgba(255,255,255,0.04)', borderRadius: 6 }} />
        <div style={{ height: 12, width: '70%', background: 'rgba(255,255,255,0.04)', borderRadius: 6 }} />
      </div>
      <div style={{ width: 200, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {[1, 2, 3].map(i => (
          <div key={i} style={{ height: 38, background: 'rgba(255,255,255,0.05)', borderRadius: 8 }} />
        ))}
      </div>
    </div>
  );
}

// ─── Action Button ───────────────────────────────────────────────────────────

interface ActionBtnProps {
  label: string;
  bg: string;
  border: string;
  color: string;
  hoverBg: string;
  onClick: () => void;
  disabled?: boolean;
}

function ActionBtn({ label, bg, border, color, hoverBg, onClick, disabled }: ActionBtnProps) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: '100%',
        padding: '9px 12px',
        borderRadius: 8,
        border: `1px solid ${border}`,
        background: hovered ? hoverBg : bg,
        color,
        fontSize: 13,
        fontWeight: 600,
        fontFamily: 'var(--font-body)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'background 150ms ease',
        textAlign: 'center',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {label}
    </button>
  );
}

// ─── Opportunity Queue Card ──────────────────────────────────────────────────

interface QueueCardProps {
  item: OpportunityItem;
  onAction: (id: string, status: string) => Promise<void>;
  busy: boolean;
}

function QueueCard({ item, onAction, busy }: QueueCardProps) {
  const [hovered, setHovered] = useState(false);
  const summary = item.summary
    ? item.summary.length > 140
      ? item.summary.slice(0, 140) + '…'
      : item.summary
    : null;

  const pillBase: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '2px 9px',
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 600,
  };

  return (
    <div
      style={{
        background: hovered ? '#141f32' : '#101828',
        border: '1px solid rgba(255,255,255,0.08)',
        borderLeft: `4px solid ${matchBorderColor(item.match_label)}`,
        borderRadius: 14,
        padding: '20px 24px',
        marginBottom: 12,
        display: 'flex',
        gap: 20,
        alignItems: 'stretch',
        transition: 'background 180ms ease',
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* LEFT: info */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <p style={{
          margin: 0,
          fontSize: 15,
          fontWeight: 700,
          color: '#eef2ff',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}>
          {item.title}
        </p>

        <p style={{ margin: 0, fontSize: 13, color: '#7d8fb3' }}>
          {item.agency || 'Unknown Agency'}
          {item.source && (
            <span style={{ marginLeft: 8, color: '#3d4f6e' }}>· {item.source}</span>
          )}
        </p>

        {/* badges + score */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
          <span style={{ ...pillBase, ...matchBadgeStyle(item.match_label) }}>
            {item.match_label}
          </span>
          <span style={{ ...pillBase, ...urgencyBadgeStyle(item.urgency) }}>
            {item.urgency}
          </span>
          <span style={{
            fontSize: 13,
            fontWeight: 700,
            color: scoreTextColor(item.final_score),
            marginLeft: 4,
          }}>
            {pct(item.final_score)}
          </span>
        </div>

        {summary && (
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#64748b', lineHeight: 1.6 }}>
            {summary}
          </p>
        )}

        <div style={{ marginTop: 6 }}>
          <Link
            to={`/opportunities/${item.id}`}
            style={{
              fontSize: 12,
              color: '#60a5fa',
              fontWeight: 500,
              textDecoration: 'none',
            }}
          >
            View Full Details →
          </Link>
        </div>
      </div>

      {/* RIGHT: actions */}
      <div style={{ flexShrink: 0, width: 200, display: 'flex', flexDirection: 'column', gap: 8, justifyContent: 'center' }}>
        <ActionBtn
          label="★ Shortlist"
          bg="rgba(34,197,94,0.12)"
          hoverBg="rgba(34,197,94,0.22)"
          border="rgba(34,197,94,0.3)"
          color="#86efac"
          onClick={() => onAction(item.id, 'Shortlisted')}
          disabled={busy}
        />
        <ActionBtn
          label="✓ Mark Reviewed"
          bg="rgba(59,130,246,0.12)"
          hoverBg="rgba(59,130,246,0.22)"
          border="rgba(59,130,246,0.3)"
          color="#93c5fd"
          onClick={() => onAction(item.id, 'Reviewed')}
          disabled={busy}
        />
        <ActionBtn
          label="✕ Ignore"
          bg="rgba(239,68,68,0.10)"
          hoverBg="rgba(239,68,68,0.20)"
          border="rgba(239,68,68,0.28)"
          color="#fca5a5"
          onClick={() => onAction(item.id, 'Ignored')}
          disabled={busy}
        />
      </div>
    </div>
  );
}

// ─── Page ────────────────────────────────────────────────────────────────────

const TOAST_CONFIG: Record<string, ToastMsg> = {
  Shortlisted: { text: 'Shortlisted ★',    color: '#86efac', bg: 'rgba(34,197,94,0.15)',  border: 'rgba(34,197,94,0.3)' },
  Reviewed:    { text: 'Marked Reviewed ✓', color: '#93c5fd', bg: 'rgba(59,130,246,0.15)', border: 'rgba(59,130,246,0.3)' },
  Ignored:     { text: 'Ignored ✕',         color: '#fca5a5', bg: 'rgba(239,68,68,0.13)',  border: 'rgba(239,68,68,0.28)' },
};

export default function ReviewQueuePage() {
  const [items,     setItems]     = useState<OpportunityItem[]>([]);
  const [loading,   setLoading]   = useState(true);
  const [busy,      setBusy]      = useState(false);
  const [reviewed,  setReviewed]  = useState(0);
  const [toast,     setToast]     = useState<ToastMsg | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    getOpportunities({ status: 'New' })
      .then(res => setItems(res.data || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  const showToast = (status: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(TOAST_CONFIG[status] ?? null);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  };

  const handleAction = async (id: string, status: string) => {
    try {
      setBusy(true);
      await updateOpportunityStatus(id, status);
      setItems(prev => prev.filter(i => i.id !== id));
      setReviewed(n => n + 1);
      showToast(status);
    } catch {
      // silently ignore; card stays in list
    } finally {
      setBusy(false);
    }
  };

  const total = items.length + reviewed;
  const progressPct = total > 0 ? Math.round((reviewed / total) * 100) : 0;

  return (
    <MainLayout>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#eef2ff', margin: '0 0 4px' }}>
          Review Queue
        </h1>
        <p style={{ margin: 0, fontSize: 14, color: '#7d8fb3' }}>
          {loading
            ? 'Loading opportunities…'
            : items.length === 0
              ? 'All caught up!'
              : `${items.length} opportunit${items.length === 1 ? 'y' : 'ies'} waiting for review`}
        </p>
      </div>

      {/* Progress bar */}
      {!loading && total > 0 && (
        <div style={{ marginBottom: 28 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12 }}>
            <span style={{ color: '#7d8fb3' }}>Session progress</span>
            <span style={{ color: '#86efac', fontWeight: 600 }}>{reviewed} reviewed this session</span>
          </div>
          <div style={{ height: 6, background: 'rgba(255,255,255,0.07)', borderRadius: 999, overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${progressPct}%`,
                background: 'linear-gradient(90deg, #22c55e, #16a34a)',
                borderRadius: 999,
                transition: 'width 400ms ease',
              }}
            />
          </div>
        </div>
      )}

      {/* Loading skeletons */}
      {loading && (
        <>
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </>
      )}

      {/* Empty state */}
      {!loading && items.length === 0 && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '64px 24px',
            background: '#101828',
            border: '1px solid rgba(34,197,94,0.2)',
            borderRadius: 16,
            gap: 16,
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: 'rgba(34,197,94,0.12)',
              border: '2px solid rgba(34,197,94,0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              boxShadow: '0 0 24px rgba(34,197,94,0.25)',
            }}
          >
            ✓
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700, color: '#86efac' }}>
              All caught up!
            </p>
            <p style={{ margin: 0, fontSize: 14, color: '#7d8fb3' }}>
              No new opportunities waiting for review.
            </p>
          </div>
          {reviewed > 0 && (
            <p style={{ margin: 0, fontSize: 13, color: '#3d4f6e' }}>
              You reviewed {reviewed} opportunit{reviewed === 1 ? 'y' : 'ies'} this session.
            </p>
          )}
        </div>
      )}

      {/* Queue cards */}
      {!loading && items.map(item => (
        <QueueCard
          key={item.id}
          item={item}
          onAction={handleAction}
          busy={busy}
        />
      ))}

      {/* Toast */}
      <Toast toast={toast} />
    </MainLayout>
  );
}
