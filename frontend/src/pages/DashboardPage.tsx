import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import MainLayout from '../layouts/MainLayout';
import Loading from '../components/Loading';
import { getDashboardStats, getSourceHealth } from '../api/dashboard';
import type { DashboardStatsResponse, SourceHealthItem, TopOpportunity } from '../types/dashboard';
import { timeAgo } from '../utils/format';

// ─── helpers ────────────────────────────────────────────────────────────────

function pct(score: number): string {
  return `${Math.round(Math.min(Math.max(score, 0), 1) * 100)}%`;
}

function scoreColor(score: number): string {
  if (score >= 0.8) return '#22c55e';
  if (score >= 0.6) return '#f59e0b';
  return '#64748b';
}

function matchBorderColor(label: string): string {
  const l = label?.toLowerCase();
  if (l?.includes('high'))   return '#22c55e';
  if (l?.includes('medium')) return '#f59e0b';
  return '#3d4f6e';
}

function urgencyBadge(urgency: string): { bg: string; color: string; label: string } {
  switch (urgency?.toLowerCase()) {
    case 'urgent':   return { bg: 'rgba(239,68,68,0.15)',   color: '#fca5a5', label: 'Urgent' };
    case 'upcoming': return { bg: 'rgba(245,158,11,0.15)',  color: '#fcd34d', label: 'Upcoming' };
    case 'safe':     return { bg: 'rgba(59,130,246,0.15)',  color: '#93c5fd', label: 'Safe' };
    case 'expired':  return { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8', label: 'Expired' };
    default:         return { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8', label: urgency || '—' };
  }
}

function matchBadge(label: string): { bg: string; color: string } {
  const l = label?.toLowerCase();
  if (l?.includes('high'))   return { bg: 'rgba(34,197,94,0.15)',  color: '#86efac' };
  if (l?.includes('medium')) return { bg: 'rgba(245,158,11,0.15)', color: '#fcd34d' };
  return { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8' };
}

function statusBadge(status: string): { bg: string; color: string } {
  switch (status?.toLowerCase()) {
    case 'new':         return { bg: 'rgba(59,130,246,0.15)',  color: '#93c5fd' };
    case 'shortlisted': return { bg: 'rgba(34,197,94,0.15)',   color: '#86efac' };
    case 'reviewed':    return { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8' };
    case 'ignored':     return { bg: 'rgba(239,68,68,0.15)',   color: '#fca5a5' };
    default:            return { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8' };
  }
}

function healthDot(status: string): string {
  switch (status?.toLowerCase()) {
    case 'success': return '#22c55e';
    case 'failed':
    case 'error':   return '#ef4444';
    case 'running': return '#f59e0b';
    default:        return '#64748b';
  }
}

function scanStatusBadge(status: string | null): { bg: string; color: string; label: string } {
  switch (status?.toLowerCase()) {
    case 'success': return { bg: 'rgba(34,197,94,0.15)',   color: '#86efac',  label: 'Success' };
    case 'failed':  return { bg: 'rgba(239,68,68,0.15)',   color: '#fca5a5',  label: 'Failed' };
    case 'running': return { bg: 'rgba(245,158,11,0.15)',  color: '#fcd34d',  label: 'Running' };
    default:        return { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8',  label: status || 'No scans' };
  }
}

// ─── sub-components ──────────────────────────────────────────────────────────

const S: Record<string, React.CSSProperties> = {
  sectionTitle: {
    fontFamily: 'var(--font-heading)',
    fontSize: 15,
    fontWeight: 600,
    color: '#eef2ff',
    marginBottom: 14,
    letterSpacing: 0.2,
  },
  card: {
    background: '#101828',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 14,
    padding: '20px 22px',
  },
  pill: {
    display: 'inline-flex',
    alignItems: 'center',
    padding: '2px 9px',
    borderRadius: 999,
    fontSize: 11,
    fontWeight: 600,
  } as React.CSSProperties,
};

function Pill({ label, bg, color }: { label: string; bg: string; color: string }) {
  return <span style={{ ...S.pill, background: bg, color }}>{label}</span>;
}

function OpportunityMiniCard({ item }: { item: TopOpportunity }) {
  const mb = matchBadge(item.match_label);
  const ub = urgencyBadge(item.urgency);
  const sb = statusBadge(item.status);
  const sc = scoreColor(item.final_score);
  const border = matchBorderColor(item.match_label);

  return (
    <div
      style={{
        background: '#101828',
        border: '1px solid rgba(255,255,255,0.07)',
        borderLeft: `4px solid ${border}`,
        borderRadius: 10,
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        transition: 'background 180ms ease',
        cursor: 'default',
      }}
      onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = '#141f32'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = '#101828'; }}
    >
      {/* left: text */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p
          style={{
            margin: '0 0 3px 0',
            fontSize: 14,
            fontWeight: 700,
            fontFamily: 'var(--font-heading)',
            color: '#eef2ff',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.title}
        </p>
        <p style={{ margin: '0 0 8px 0', fontSize: 12, color: '#7d8fb3' }}>
          {item.agency || '—'}
        </p>
        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
          <Pill label={item.match_label} bg={mb.bg} color={mb.color} />
          <Pill label={ub.label} bg={ub.bg} color={ub.color} />
          <Pill label={item.status} bg={sb.bg} color={sb.color} />
        </div>
      </div>

      {/* right: score + link */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flexShrink: 0 }}>
        <span style={{ fontSize: 22, fontWeight: 700, fontFamily: 'var(--font-heading)', color: sc, lineHeight: 1 }}>
          {pct(item.final_score)}
        </span>
        <Link
          to={`/opportunities/${item.id}`}
          style={{
            fontSize: 12,
            color: '#60a5fa',
            fontWeight: 500,
            whiteSpace: 'nowrap',
            textDecoration: 'none',
          }}
        >
          View →
        </Link>
      </div>
    </div>
  );
}

function StatTopCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div
      style={{
        background: '#101828',
        border: '1px solid rgba(255,255,255,0.09)',
        borderRadius: 14,
        padding: '20px 20px 18px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* top accent bar */}
      <div
        style={{
          position: 'absolute',
          top: 0, left: 0, right: 0,
          height: 3,
          background: accent,
          opacity: 0.7,
        }}
      />
      <p
        style={{
          margin: '0 0 10px 0',
          fontSize: 11,
          fontWeight: 600,
          color: '#7d8fb3',
          letterSpacing: '0.07em',
          textTransform: 'uppercase',
        }}
      >
        {label}
      </p>
      <span
        style={{
          fontSize: 28,
          fontWeight: 700,
          fontFamily: 'var(--font-heading)',
          color: accent,
          lineHeight: 1,
        }}
      >
        {value}
      </span>
    </div>
  );
}

function UrgentDeadlineCard({ item, variant }: { item: TopOpportunity; variant: 'urgent' | 'upcoming' }) {
  const isUrgent = variant === 'urgent';
  const tint = isUrgent ? 'rgba(239,68,68,0.08)' : 'rgba(245,158,11,0.08)';
  const borderC = isUrgent ? 'rgba(239,68,68,0.25)' : 'rgba(245,158,11,0.25)';
  const accentC = isUrgent ? '#fca5a5' : '#fcd34d';

  return (
    <div
      style={{
        background: tint,
        border: `1px solid ${borderC}`,
        borderRadius: 12,
        padding: '16px 18px',
        flex: 1,
        minWidth: 0,
      }}
    >
      <p
        style={{
          margin: '0 0 4px 0',
          fontSize: 13,
          fontWeight: 700,
          fontFamily: 'var(--font-heading)',
          color: '#eef2ff',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {item.title}
      </p>
      <p style={{ margin: '0 0 10px 0', fontSize: 12, color: '#7d8fb3' }}>
        {item.agency || '—'}
      </p>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 11, color: accentC, fontWeight: 600 }}>
          {isUrgent ? '⚠ Urgent deadline' : '↑ Upcoming deadline'}
        </span>
        <span style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--font-heading)', color: accentC }}>
          {pct(item.final_score)}
        </span>
      </div>
    </div>
  );
}

// ─── page ────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const [stats, setStats]             = useState<DashboardStatsResponse | null>(null);
  const [sourceHealth, setSourceHealth] = useState<SourceHealthItem[]>([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const statsResponse  = await getDashboardStats();
        const healthResponse = await getSourceHealth();
        setStats(statsResponse);
        setSourceHealth(healthResponse.data || []);
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  if (loading) {
    return <MainLayout><Loading rows={6} /></MainLayout>;
  }

  if (!stats) {
    return (
      <MainLayout>
        <p style={{ color: 'var(--text-secondary)' }}>Failed to load dashboard data.</p>
      </MainLayout>
    );
  }

  const d = stats.data;
  const scan = d.latest_scan;
  const scanBadge = scanStatusBadge(scan.scan_status);

  const urgentItems   = d.top_opportunities.filter(o => o.urgency?.toLowerCase() === 'urgent').slice(0, 3);
  const upcomingItems = d.top_opportunities.filter(o => o.urgency?.toLowerCase() === 'upcoming').slice(0, 3 - urgentItems.length);
  const deadlineItems = [...urgentItems, ...upcomingItems].slice(0, 3);

  return (
    <MainLayout>
      {/* ── Page header ── */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 24, fontWeight: 700, color: '#eef2ff', margin: 0 }}>
          Dashboard
        </h1>
        <p style={{ margin: '4px 0 0 0', fontSize: 14, color: '#7d8fb3' }}>
          Procurement Intelligence Overview
        </p>
      </div>

      {/* ── Stat cards ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <StatTopCard label="Total"       value={d.totals.total_opportunities} accent="#3b82f6" />
        <StatTopCard label="High Match"  value={d.totals.high_match}          accent="#22c55e" />
        <StatTopCard label="Urgent"      value={d.urgency.urgent}             accent="#ef4444" />
        <StatTopCard label="Shortlisted" value={d.review_status.shortlisted}  accent="#3b82f6" />
        <StatTopCard label="New Today"   value={d.review_status.new}          accent="#a855f7" />
      </div>

      {/* ── Two-column section ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 380px',
          gap: 20,
          marginBottom: 24,
          alignItems: 'start',
        }}
      >
        {/* LEFT – Top Opportunities */}
        <div>
          <p style={S.sectionTitle}>Top Matched Opportunities</p>
          {d.top_opportunities.length === 0 ? (
            <div style={{ ...S.card, color: '#7d8fb3', fontSize: 14 }}>No opportunities found.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {d.top_opportunities.slice(0, 5).map(item => (
                <OpportunityMiniCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* RIGHT – Latest Scan + Source Health */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* Latest Scan */}
          <div style={S.card}>
            <p style={S.sectionTitle}>Latest Scan</p>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <span style={{ fontSize: 13, color: '#7d8fb3' }}>
                {scan.source_name || 'Unknown source'}
              </span>
              <span style={{ ...S.pill, background: scanBadge.bg, color: scanBadge.color }}>
                {scanBadge.label}
              </span>
            </div>

            {scan.started_at && (
              <p style={{ fontSize: 12, color: '#3d4f6e', marginBottom: 14 }}>
                {timeAgo(scan.started_at)}
              </p>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
              {[
                { label: 'Fetched',  value: scan.items_fetched },
                { label: 'Saved',    value: scan.items_saved },
                { label: 'Updated',  value: scan.items_updated },
              ].map(stat => (
                <div
                  key={stat.label}
                  style={{
                    background: 'rgba(255,255,255,0.04)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    borderRadius: 8,
                    padding: '10px 0',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-heading)', color: '#eef2ff' }}>
                    {stat.value ?? 0}
                  </div>
                  <div style={{ fontSize: 11, color: '#7d8fb3', marginTop: 2 }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Source Health */}
          <div style={S.card}>
            <p style={S.sectionTitle}>Source Health</p>
            {sourceHealth.length === 0 ? (
              <p style={{ fontSize: 13, color: '#7d8fb3' }}>No source data available.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
                {sourceHealth.map((src, i) => (
                  <div
                    key={src.source_name}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '12px 0',
                      borderBottom: i < sourceHealth.length - 1 ? '1px solid rgba(255,255,255,0.06)' : 'none',
                    }}
                  >
                    {/* dot */}
                    <span
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: '50%',
                        background: healthDot(src.last_status),
                        flexShrink: 0,
                        boxShadow: `0 0 6px ${healthDot(src.last_status)}`,
                      }}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#eef2ff' }}>
                        {src.source_name}
                      </p>
                      <p style={{ margin: '2px 0 0 0', fontSize: 11, color: '#3d4f6e' }}>
                        Fetched {src.items_fetched ?? 0} &nbsp;·&nbsp; Saved {src.items_saved ?? 0} &nbsp;·&nbsp; Updated {src.items_updated ?? 0}
                      </p>
                    </div>
                    <span style={{ fontSize: 12, color: healthDot(src.last_status), fontWeight: 600, flexShrink: 0 }}>
                      {src.last_status || 'unknown'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* ── Urgent Deadlines ── */}
      <div>
        <p style={S.sectionTitle}>Urgent Deadlines</p>
        {deadlineItems.length === 0 ? (
          <div
            style={{
              ...S.card,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: '#86efac',
              fontSize: 14,
            }}
          >
            <span style={{ fontSize: 16 }}>✓</span>
            No urgent deadlines right now
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 14 }}>
            {deadlineItems.map(item => (
              <UrgentDeadlineCard
                key={item.id}
                item={item}
                variant={item.urgency?.toLowerCase() === 'urgent' ? 'urgent' : 'upcoming'}
              />
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
