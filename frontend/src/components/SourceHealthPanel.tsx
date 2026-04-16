import type { SourceHealthItem } from "../types/scan";

type Props = {
  items: SourceHealthItem[];
};

export default function SourceHealthPanel({ items }: Props) {
  if (!items.length) {
    return <p>No source health data found.</p>;
  }

  return (
    <div style={{ display: "grid", gap: "12px" }}>
      {items.map((item) => (
        <div
          key={item.source_name}
          style={{
            background: "#1e1e1e",
            border: "1px solid #333",
            borderRadius: "14px",
            padding: "16px",
          }}
        >
          <h4 style={{ marginTop: 0, marginBottom: "8px" }}>{item.source_name}</h4>
          <p style={{ margin: "4px 0", color: "#bbb" }}>Status: {item.last_status}</p>
          <p style={{ margin: "4px 0", color: "#999" }}>
            Fetched: {item.items_fetched} | Saved: {item.items_saved} | Updated:{" "}
            {item.items_updated}
          </p>
          {item.last_error && (
            <p style={{ margin: "4px 0", color: "#ff9b9b" }}>Error: {item.last_error}</p>
          )}
        </div>
      ))}
    </div>
  );
}
