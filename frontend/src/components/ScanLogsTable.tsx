import type { CSSProperties } from "react";
import type { ScanLogItem } from "../types/scan";

type Props = {
  items: ScanLogItem[];
};

export default function ScanLogsTable({ items }: Props) {
  if (!items.length) {
    return <p>No scan logs found.</p>;
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          background: "#1e1e1e",
          border: "1px solid #333",
          borderRadius: "14px",
          overflow: "hidden",
        }}
      >
        <thead>
          <tr style={{ background: "#202020" }}>
            <th style={cellStyle}>Source</th>
            <th style={cellStyle}>Status</th>
            <th style={cellStyle}>Fetched</th>
            <th style={cellStyle}>Saved</th>
            <th style={cellStyle}>Updated</th>
            <th style={cellStyle}>Started</th>
            <th style={cellStyle}>Finished</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id} style={{ borderTop: "1px solid #333" }}>
              <td style={cellStyle}>{item.source_name}</td>
              <td style={cellStyle}>{item.scan_status}</td>
              <td style={cellStyle}>{item.items_fetched}</td>
              <td style={cellStyle}>{item.items_saved}</td>
              <td style={cellStyle}>{item.items_updated}</td>
              <td style={cellStyle}>{item.started_at || "-"}</td>
              <td style={cellStyle}>{item.finished_at || "-"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const cellStyle: CSSProperties = {
  textAlign: "left",
  padding: "12px",
  fontSize: "14px",
  color: "#ddd",
};
