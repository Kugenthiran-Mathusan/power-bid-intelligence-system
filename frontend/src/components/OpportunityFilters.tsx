import Btn from './Btn';

type FilterProps = {
  filters: {
    source: string;
    status: string;
    match_label: string;
    urgency: string;
    keyword: string;
    min_score: string;
  };
  onChange: (name: string, value: string) => void;
  onApply: () => void;
  onReset: () => void;
};

export default function OpportunityFilters({ filters, onChange, onApply, onReset }: FilterProps) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 10,
          marginBottom: 10,
        }}
      >
        <input
          placeholder="Search keyword…"
          value={filters.keyword}
          onChange={e => onChange('keyword', e.target.value)}
        />
        <input
          placeholder="Source"
          value={filters.source}
          onChange={e => onChange('source', e.target.value)}
        />
        <select value={filters.status} onChange={e => onChange('status', e.target.value)}>
          <option value="">All Statuses</option>
          <option value="New">New</option>
          <option value="Reviewed">Reviewed</option>
          <option value="Shortlisted">Shortlisted</option>
          <option value="Ignored">Ignored</option>
        </select>
        <select value={filters.match_label} onChange={e => onChange('match_label', e.target.value)}>
          <option value="">All Match Labels</option>
          <option value="High Match">High Match</option>
          <option value="Medium Match">Medium Match</option>
          <option value="Low Match">Low Match</option>
        </select>
        <select value={filters.urgency} onChange={e => onChange('urgency', e.target.value)}>
          <option value="">All Urgency</option>
          <option value="urgent">Urgent</option>
          <option value="upcoming">Upcoming</option>
          <option value="safe">Safe</option>
          <option value="expired">Expired</option>
        </select>
        <input
          placeholder="Min Score (0–1)"
          value={filters.min_score}
          onChange={e => onChange('min_score', e.target.value)}
        />
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <Btn variant="primary" onClick={onApply}>Apply Filters</Btn>
        <Btn variant="ghost"   onClick={onReset}>✕ Reset</Btn>
      </div>
    </div>
  );
}
