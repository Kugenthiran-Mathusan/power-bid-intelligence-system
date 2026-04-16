import { Link } from "react-router-dom";
import type { OpportunityItem } from "../types/opportunity";
import { formatDateTime, formatScore } from "../utils/format";
import Badge from "./Badge";

type Props = {
  item: OpportunityItem;
  onStatusChange: (id: string, status: string) => void;
};

const getMatchVariant = (label: string) => {
  if (label === "High Match") return "success";
  if (label === "Medium Match") return "warning";
  return "neutral";
};

const getUrgencyVariant = (urgency: string) => {
  if (urgency === "urgent") return "danger";
  if (urgency === "upcoming") return "warning";
  if (urgency === "expired") return "danger";
  return "info";
};

const getStatusVariant = (status: string) => {
  if (status === "Shortlisted") return "success";
  if (status === "Ignored") return "danger";
  if (status === "Reviewed") return "info";
  return "neutral";
};

export default function OpportunityCard({ item, onStatusChange }: Props) {
  return (
    <div
      style={{
        background: "#1e1e1e",
        border: "1px solid #333",
        borderRadius: "18px",
        padding: "18px",
        marginBottom: "14px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "16px",
          flexWrap: "wrap",
        }}
      >
        <div style={{ flex: 1, minWidth: "280px" }}>
          <h3 style={{ marginTop: 0, marginBottom: "8px" }}>{item.title}</h3>

          <p style={{ color: "#bbb", margin: "6px 0" }}>{item.agency || "Unknown Agency"}</p>

          <div
            style={{
              display: "flex",
              gap: "8px",
              flexWrap: "wrap",
              margin: "10px 0 12px 0",
            }}
          >
            <Badge label={item.match_label} variant={getMatchVariant(item.match_label)} />
            <Badge label={item.urgency} variant={getUrgencyVariant(item.urgency)} />
            <Badge label={item.status} variant={getStatusVariant(item.status)} />
            <Badge label={`Score ${formatScore(item.final_score)}`} variant="info" />
          </div>

          <p style={{ color: "#ccc", margin: "8px 0" }}>
            {item.summary || "No summary available."}
          </p>

          <p style={{ color: "#888", margin: "8px 0", fontSize: "14px" }}>
            Source: {item.source} | Deadline: {formatDateTime(item.submission_deadline)}
          </p>

          <div
            style={{
              marginTop: "10px",
              display: "flex",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <Link
              to={`/opportunities/${item.id}`}
              style={{ color: "#9fd0ff", textDecoration: "none" }}
            >
              View details
            </Link>

            {item.notice_url && (
              <a
                href={item.notice_url}
                target="_blank"
                rel="noreferrer"
                style={{ color: "#7db7ff" }}
              >
                Open source notice
              </a>
            )}
          </div>
        </div>

        <div style={{ minWidth: "200px" }}>
          <label
            style={{
              display: "block",
              marginBottom: "8px",
              color: "#aaa",
              fontSize: "14px",
            }}
          >
            Review Status
          </label>
          <select
            value={item.status}
            onChange={(event) => onStatusChange(item.id, event.target.value)}
            style={{ width: "100%", padding: "10px" }}
          >
            <option value="New">New</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Ignored">Ignored</option>
          </select>
        </div>
      </div>
    </div>
  );
}
