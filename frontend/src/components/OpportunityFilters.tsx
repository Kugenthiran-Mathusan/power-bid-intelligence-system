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

export default function OpportunityFilters({
  filters,
  onChange,
  onApply,
  onReset,
}: FilterProps) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        gap: "12px",
        marginBottom: "20px",
      }}
    >
      <input
        placeholder="Keyword"
        value={filters.keyword}
        onChange={(event) => onChange("keyword", event.target.value)}
      />
      <input
        placeholder="Source"
        value={filters.source}
        onChange={(event) => onChange("source", event.target.value)}
      />
      <select value={filters.status} onChange={(event) => onChange("status", event.target.value)}>
        <option value="">All Statuses</option>
        <option value="New">New</option>
        <option value="Reviewed">Reviewed</option>
        <option value="Shortlisted">Shortlisted</option>
        <option value="Ignored">Ignored</option>
      </select>
      <select
        value={filters.match_label}
        onChange={(event) => onChange("match_label", event.target.value)}
      >
        <option value="">All Match Labels</option>
        <option value="High Match">High Match</option>
        <option value="Medium Match">Medium Match</option>
        <option value="Low Match">Low Match</option>
      </select>
      <select value={filters.urgency} onChange={(event) => onChange("urgency", event.target.value)}>
        <option value="">All Urgency</option>
        <option value="urgent">urgent</option>
        <option value="upcoming">upcoming</option>
        <option value="safe">safe</option>
        <option value="expired">expired</option>
      </select>
      <input
        placeholder="Min Score (0-1)"
        value={filters.min_score}
        onChange={(event) => onChange("min_score", event.target.value)}
      />

      <button onClick={onApply}>Apply</button>
      <button onClick={onReset}>Reset</button>
    </div>
  );
}
