import type { ReactNode } from 'react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getOpportunityById, updateOpportunityStatus } from '../api/opportunities';
import Badge from '../components/Badge';
import Btn from '../components/Btn';
import FeedbackMessage from '../components/FeedbackMessage';
import Loading from '../components/Loading';
import MainLayout from '../layouts/MainLayout';
import type { OpportunityItem } from '../types/opportunity';
import { formatDate, formatDateTime } from '../utils/format';
import type { BadgeVariant } from '../components/Badge';

function matchVariant(label: string): BadgeVariant {
  const l = label?.toLowerCase();
  if (l?.includes('high'))   return 'success';
  if (l?.includes('medium')) return 'warning';
  return 'neutral';
}
function urgencyVariant(u: string): BadgeVariant {
  const l = u?.toLowerCase();
  if (l === 'urgent' || l === 'critical') return 'danger';
  if (l === 'upcoming' || l === 'high')   return 'warning';
  if (l === 'safe' || l === 'medium')     return 'info';
  return 'neutral';
}
function statusVariant(s: string): BadgeVariant {
  const l = s?.toLowerCase();
  if (l === 'shortlisted') return 'success';
  if (l === 'ignored')     return 'danger';
  if (l === 'reviewed')    return 'neutral';
  return 'info';
}

function pct(v?: number | null) {
  if (v == null) return '—';
  return `${Math.round(Math.min(Math.max(v, 0), 1) * 100)}%`;
}

function scoreBarColor(v: number): string {
  if (v >= 0.75) return '#22c55e';
  if (v >= 0.5)  return '#3b82f6';
  if (v >= 0.3)  return '#f59e0b';
  return '#ef4444';
}

export default function OpportunityDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item,        setItem]        = useState<OpportunityItem | null>(null);
  const [loading,     setLoading]     = useState(true);
  const [message,     setMessage]     = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');

  const loadOpportunity = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const response = await getOpportunityById(id);
      setItem(response.data || null);
    } catch {
      setItem(null);
      setMessage('Failed to load opportunity details.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { loadOpportunity(); }, [loadOpportunity]);

  const handleStatusChange = async (status: string) => {
    if (!id) return;
    try {
      await updateOpportunityStatus(id, status);
      setMessage('Status updated successfully.');
      setMessageType('success');
      loadOpportunity();
    } catch {
      setMessage('Failed to update status.');
      setMessageType('error');
    }
  };

  if (loading) return <MainLayout><Loading rows={5} /></MainLayout>;
  if (!item)   return <MainLayout><p style={{ color: 'var(--text-secondary)' }}>Opportunity not found.</p></MainLayout>;

  const card: React.CSSProperties = {
    background: '#101828',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: '18px 20px',
  };

  return (
    <MainLayout>
      {/* Back + breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <Btn variant="ghost" size="sm" onClick={() => navigate(-1)}>← Back</Btn>
        <span style={{ fontSize: 12, color: '#3d4f6e' }}>
          Opportunities → <span style={{ color: '#7d8fb3' }}>{item.title}</span>
        </span>
      </div>

      {message && <FeedbackMessage message={message} type={messageType} />}

      {/* Title row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#eef2ff', margin: '0 0 6px', lineHeight: 1.3 }}>
            {item.title}
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: '#7d8fb3' }}>{item.agency || 'Unknown Agency'}</p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>
          <Btn variant="success" onClick={() => handleStatusChange('Shortlisted')}>★ Shortlist</Btn>
          {item.notice_url && (
            <Btn variant="primary" onClick={() => window.open(item.notice_url, '_blank', 'noreferrer')}>
              Open Notice ↗
            </Btn>
          )}
        </div>
      </div>

      {/* Badges */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 24 }}>
        <Badge label={item.match_label} variant={matchVariant(item.match_label)} />
        <Badge label={item.urgency}     variant={urgencyVariant(item.urgency)} />
        <Badge label={item.status}      variant={statusVariant(item.status)} />
      </div>

      {/* Info grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: 24 }}>
        <InfoBlock label="Deadline"    value={formatDate(item.submission_deadline)} accent={item.urgency?.toLowerCase() === 'urgent' ? '#ef4444' : undefined} />
        <InfoBlock label="Budget"      value={item.budget || '—'} />
        <InfoBlock label="Country"     value={item.country || '—'} />
        <InfoBlock label="Eligibility" value={item.eligibility_requirements || '—'} />
      </div>

      {/* Score + Why Matched */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        {/* Score Breakdown */}
        <div style={card}>
          <p style={{ margin: '0 0 16px', fontWeight: 600, fontSize: 14, color: '#eef2ff' }}>Score Breakdown</p>
          {[
            { label: 'Keyword',  val: item.keyword_score },
            { label: 'Semantic', val: item.semantic_score },
            { label: 'Bonus',    val: item.bonus_score },
          ].map(({ label, val }) => (
            <div key={label} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
                <span style={{ color: '#7d8fb3' }}>{label}</span>
                <span style={{ color: scoreBarColor(val), fontWeight: 600 }}>{pct(val)}</span>
              </div>
              <div style={{ height: 6, background: 'rgba(255,255,255,0.07)', borderRadius: 999, overflow: 'hidden' }}>
                <div
                  style={{
                    width: pct(val),
                    height: '100%',
                    background: scoreBarColor(val),
                    borderRadius: 999,
                    transition: 'width 0.5s ease',
                  }}
                />
              </div>
            </div>
          ))}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: 12, marginTop: 4, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 13, color: '#7d8fb3' }}>Final Score</span>
            <span style={{ fontSize: 24, fontWeight: 700, color: scoreBarColor(item.final_score) }}>
              {pct(item.final_score)}
            </span>
          </div>
        </div>

        {/* Why Matched */}
        <div style={card}>
          <p style={{ margin: '0 0 12px', fontWeight: 600, fontSize: 14, color: '#eef2ff' }}>Why This Matched</p>
          <p style={{ margin: 0, fontSize: 13, color: '#7d8fb3', lineHeight: 1.7 }}>
            {item.why_matched || 'No explanation available.'}
          </p>
        </div>
      </div>

      {/* Matched Keywords */}
      {(item.matched_keywords?.length ?? 0) > 0 && (
        <Section title="Matched Keywords">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {item.matched_keywords.map(kw => (
              <span key={kw} style={{
                padding: '3px 10px',
                borderRadius: 999,
                fontSize: 12,
                fontWeight: 500,
                background: 'rgba(59,130,246,0.12)',
                color: '#93c5fd',
                border: '1px solid rgba(59,130,246,0.25)',
              }}>
                {kw}
              </span>
            ))}
          </div>
        </Section>
      )}

      {/* Summary */}
      {item.summary && (
        <Section title="Summary">
          <p style={{ margin: 0, fontSize: 14, color: '#94a3b8', lineHeight: 1.7 }}>{item.summary}</p>
        </Section>
      )}

      {/* Description */}
      {item.description && (
        <Section title="Description">
          <p style={{ margin: 0, fontSize: 13, color: '#64748b', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{item.description}</p>
        </Section>
      )}

      {/* Review Decision */}
      <div style={{
        ...card,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        flexWrap: 'wrap',
        marginTop: 24,
      }}>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#7d8fb3' }}>Review Decision:</span>
        <select
          value={item.status}
          onChange={e => handleStatusChange(e.target.value)}
          style={{
            background: 'var(--bg-secondary)',
            color: 'var(--text-secondary)',
            border: '1px solid rgba(255,255,255,0.1)',
            borderRadius: 6,
            padding: '7px 12px',
            fontSize: 13,
            cursor: 'pointer',
          }}
        >
          <option value="New">New</option>
          <option value="Reviewed">Reviewed</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Ignored">Ignored</option>
        </select>
        <Btn variant="success" onClick={() => handleStatusChange('Shortlisted')}>★ Shortlist</Btn>
        <Btn variant="primary" onClick={() => handleStatusChange('Reviewed')}>✓ Mark Reviewed</Btn>
        <Btn variant="danger"  onClick={() => handleStatusChange('Ignored')}>✕ Ignore</Btn>
      </div>

      {/* Published */}
      {item.published_date && (
        <p style={{ marginTop: 12, fontSize: 11, color: '#3d4f6e' }}>
          Published: {formatDateTime(item.published_date)}
        </p>
      )}
    </MainLayout>
  );
}

function InfoBlock({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div style={{
      background: '#101828',
      border: '1px solid rgba(255,255,255,0.07)',
      borderRadius: 10,
      padding: '14px 16px',
    }}>
      <p style={{ margin: '0 0 5px', fontSize: 11, color: '#3d4f6e', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        {label}
      </p>
      <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: accent || '#eef2ff' }}>{value}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <p style={{ margin: '0 0 10px', fontSize: 14, fontWeight: 600, color: '#eef2ff' }}>{title}</p>
      {children}
    </div>
  );
}
