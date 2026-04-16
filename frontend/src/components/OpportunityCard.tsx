import { Link } from 'react-router-dom';
import type { OpportunityItem } from '../types/opportunity';
import { formatDate, daysUntil } from '../utils/format';
import { matchLabelColor, scoreColor } from '../utils/styles';
import Badge, { type BadgeVariant } from './Badge';
import Btn from './Btn';

interface Props {
  item: OpportunityItem;
  onStatusChange: (id: string, status: string) => void;
}

function matchVariant(label: string): BadgeVariant {
  const l = label?.toLowerCase();
  if (l?.includes('high')) return 'success';
  if (l?.includes('medium')) return 'warning';
  return 'neutral';
}
function urgencyVariant(u: string): BadgeVariant {
  const l = u?.toLowerCase();
  if (l === 'critical') return 'danger';
  if (l === 'high' || l === 'urgent') return 'warning';
  if (l === 'medium' || l === 'upcoming') return 'info';
  return 'neutral';
}
function statusVariant(s: string): BadgeVariant {
  const l = s?.toLowerCase();
  if (l === 'shortlisted') return 'success';
  if (l === 'ignored') return 'danger';
  if (l === 'reviewed') return 'neutral';
  return 'info';
}

export default function OpportunityCard({ item, onStatusChange }: Props) {
  const matchColors = matchLabelColor(item.match_label);
  const scoreColors = scoreColor(item.final_score);
  const days = daysUntil(item.submission_deadline);
  const isUrgentDeadline = days !== null && days <= 7 && days >= 0;
  const scorePct = `${Math.round(Math.min(Math.max(item.final_score ?? 0, 0), 1) * 100)}%`;

  return (
    <div
      style={{
        background: 'var(--bg-card)',
        border: `1px solid var(--border)`,
        borderLeft: `4px solid ${matchColors.border}`,
        borderRadius: 'var(--radius-lg)',
        padding: '16px 20px',
        marginBottom: 10,
        display: 'flex',
        gap: 16,
        alignItems: 'stretch',
        transition: 'transform var(--transition-normal), box-shadow var(--transition-normal)',
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.transform = 'translateY(-2px)';
        el.style.boxShadow = `0 4px 20px rgba(0,0,0,0.3)`;
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.transform = 'translateY(0)';
        el.style.boxShadow = 'none';
      }}
    >
      {/* Main content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <h3
          style={{
            margin: '0 0 4px 0',
            fontSize: 15,
            fontWeight: 700,
            color: 'var(--text-primary)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.title}
        </h3>

        <p style={{ margin: '0 0 10px 0', fontSize: 12, color: 'var(--text-muted)' }}>
          {item.agency || 'Unknown Agency'}
          <span style={{ margin: '0 6px', color: 'var(--border-light)' }}>•</span>
          {item.source}
          {item.published_date && (
            <>
              <span style={{ margin: '0 6px', color: 'var(--border-light)' }}>•</span>
              {formatDate(item.published_date)}
            </>
          )}
        </p>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
          <Badge label={item.match_label} variant={matchVariant(item.match_label)} />
          <Badge label={item.urgency}     variant={urgencyVariant(item.urgency)} />
          <Badge label={item.status}      variant={statusVariant(item.status)} />
        </div>

        {item.summary && (
          <p
            style={{
              margin: '0 0 14px 0',
              fontSize: 13,
              color: 'var(--text-secondary)',
              lineHeight: 1.5,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {item.summary}
          </p>
        )}

        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Link
            to={`/opportunities/${item.id}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '5px 14px',
              borderRadius: 6,
              fontSize: 12,
              fontWeight: 600,
              color: '#94a3b8',
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.04)',
              textDecoration: 'none',
              transition: 'all 150ms ease',
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLAnchorElement;
              el.style.background = 'rgba(255,255,255,0.09)';
              el.style.color = '#e2e8f0';
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLAnchorElement;
              el.style.background = 'rgba(255,255,255,0.04)';
              el.style.color = '#94a3b8';
            }}
          >
            View Details
          </Link>
          <Btn
            size="sm"
            variant="success"
            onClick={() => onStatusChange(item.id, 'Shortlisted')}
          >
            ★ Shortlist
          </Btn>
        </div>
      </div>

      {/* Right: score + deadline + status */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 10,
          flexShrink: 0,
          minWidth: 110,
        }}
      >
        {/* Score */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '8px 14px',
            borderRadius: 8,
            background: scoreColors.bg,
            border: `1px solid ${scoreColors.border}`,
          }}
        >
          <span style={{ fontSize: 10, color: 'var(--text-muted)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
            Score
          </span>
          <span style={{ fontSize: 20, fontWeight: 700, color: scoreColors.text, lineHeight: 1.2 }}>
            {scorePct}
          </span>
        </div>

        {/* Deadline */}
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 10, color: 'var(--text-muted)', marginBottom: 2 }}>Deadline</div>
          <div style={{ fontSize: 12, fontWeight: 500, color: isUrgentDeadline ? 'var(--accent-red)' : 'var(--text-secondary)' }}>
            {item.submission_deadline ? formatDate(item.submission_deadline) : '—'}
          </div>
          {isUrgentDeadline && days !== null && (
            <div style={{ fontSize: 10, color: 'var(--accent-red)', marginTop: 2 }}>
              {days === 0 ? 'Due today!' : `${days}d left`}
            </div>
          )}
        </div>

        {/* Status select */}
        <select
          value={item.status}
          onChange={e => onStatusChange(item.id, e.target.value)}
          style={{
            background: 'var(--bg-secondary)',
            color: 'var(--text-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 6,
            padding: '5px 8px',
            fontSize: 12,
            width: '100%',
            cursor: 'pointer',
          }}
        >
          <option value="New">New</option>
          <option value="Reviewed">Reviewed</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Ignored">Ignored</option>
        </select>
      </div>
    </div>
  );
}
