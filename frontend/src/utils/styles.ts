export interface ColorSet {
  bg: string;
  border: string;
  text: string;
  glow?: string;
}

/* Match label: High / Medium / Low */
export function matchLabelColor(label?: string): ColorSet {
  switch (label?.toLowerCase()) {
    case 'high':
      return { bg: 'var(--accent-green-bg)', border: 'var(--accent-green)', text: 'var(--accent-green)', glow: 'var(--glow-green)' };
    case 'medium':
      return { bg: 'var(--accent-amber-bg)', border: 'var(--accent-amber)', text: 'var(--accent-amber)', glow: 'var(--glow-amber)' };
    case 'low':
    default:
      return { bg: 'rgba(143,163,192,0.08)', border: 'var(--border-light)', text: 'var(--text-secondary)' };
  }
}

/* Urgency: Critical / High / Medium / Low */
export function urgencyColor(urgency?: string): ColorSet {
  switch (urgency?.toLowerCase()) {
    case 'critical':
      return { bg: 'var(--accent-red-bg)', border: 'var(--accent-red)', text: 'var(--accent-red)' };
    case 'high':
      return { bg: 'var(--accent-amber-bg)', border: 'var(--accent-amber)', text: 'var(--accent-amber)' };
    case 'medium':
      return { bg: 'var(--accent-blue-bg)', border: 'var(--accent-blue)', text: 'var(--accent-blue)' };
    case 'low':
    default:
      return { bg: 'rgba(143,163,192,0.08)', border: 'var(--border-light)', text: 'var(--text-secondary)' };
  }
}

/* Status: new / shortlisted / reviewed / ignored */
export function statusColor(status?: string): ColorSet {
  switch (status?.toLowerCase()) {
    case 'new':
      return { bg: 'var(--accent-blue-bg)', border: 'var(--accent-blue)', text: 'var(--accent-blue)' };
    case 'shortlisted':
      return { bg: 'var(--accent-green-bg)', border: 'var(--accent-green)', text: 'var(--accent-green)' };
    case 'reviewed':
      return { bg: 'rgba(143,163,192,0.08)', border: 'var(--border-light)', text: 'var(--text-secondary)' };
    case 'ignored':
      return { bg: 'var(--accent-red-bg)', border: 'var(--accent-red)', text: 'var(--accent-red)' };
    default:
      return { bg: 'rgba(143,163,192,0.08)', border: 'var(--border-light)', text: 'var(--text-muted)' };
  }
}

/* Score value: 0.0 – 1.0 */
export function scoreColor(score?: number | null): ColorSet {
  if (score == null) return { bg: 'transparent', border: 'transparent', text: 'var(--text-muted)' };
  if (score >= 0.75) return { bg: 'var(--accent-green-bg)', border: 'var(--accent-green)', text: 'var(--accent-green)', glow: 'var(--glow-green)' };
  if (score >= 0.50) return { bg: 'var(--accent-blue-bg)',  border: 'var(--accent-blue)',  text: 'var(--accent-blue)',  glow: 'var(--glow-blue)' };
  if (score >= 0.30) return { bg: 'var(--accent-amber-bg)', border: 'var(--accent-amber)', text: 'var(--accent-amber)', glow: 'var(--glow-amber)' };
  return { bg: 'var(--accent-red-bg)', border: 'var(--accent-red)', text: 'var(--accent-red)' };
}

/* Source health: success / warning / failed / unknown */
export function healthColor(status?: string): string {
  switch (status?.toLowerCase()) {
    case 'success': return 'var(--accent-green)';
    case 'warning': return 'var(--accent-amber)';
    case 'failed':
    case 'error':   return 'var(--accent-red)';
    default:        return 'var(--text-muted)';
  }
}
