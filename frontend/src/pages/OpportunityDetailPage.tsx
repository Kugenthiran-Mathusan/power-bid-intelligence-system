import type { ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getOpportunityById, updateOpportunityStatus } from "../api/opportunities";
import Badge from "../components/Badge";
import FeedbackMessage from "../components/FeedbackMessage";
import Loading from "../components/Loading";
import MainLayout from "../layouts/MainLayout";
import type { OpportunityItem } from "../types/opportunity";
import { formatDateTime, formatScore } from "../utils/format";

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

export default function OpportunityDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [item, setItem] = useState<OpportunityItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");

  const loadOpportunity = useCallback(async () => {
    if (!id) return;

    try {
      setLoading(true);
      const response = await getOpportunityById(id);
      setItem(response.data || null);
    } catch (error) {
      console.error("Failed to load opportunity:", error);
      setItem(null);
      setMessage("Failed to load opportunity details.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOpportunity();
  }, [loadOpportunity]);

  const handleStatusChange = async (status: string) => {
    if (!id) return;

    try {
      await updateOpportunityStatus(id, status);
      setMessage("Status updated successfully.");
      setMessageType("success");
      loadOpportunity();
    } catch (error) {
      console.error("Failed to update status:", error);
      setMessage("Failed to update status.");
      setMessageType("error");
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <Loading />
      </MainLayout>
    );
  }

  if (!item) {
    return (
      <MainLayout>
        <p>Opportunity not found.</p>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <button onClick={() => navigate(-1)} style={{ marginBottom: "16px" }}>
        Back
      </button>

      {message && <FeedbackMessage message={message} type={messageType} />}

      <div
        style={{
          background: "#1e1e1e",
          border: "1px solid #333",
          borderRadius: "18px",
          padding: "24px",
        }}
      >
        <h2 style={{ marginTop: 0 }}>{item.title}</h2>

        <p style={{ color: "#bbb", marginBottom: "12px" }}>{item.agency || "Unknown Agency"}</p>

        <div
          style={{
            display: "flex",
            gap: "8px",
            flexWrap: "wrap",
            marginBottom: "20px",
          }}
        >
          <Badge label={item.match_label} variant={getMatchVariant(item.match_label)} />
          <Badge label={item.urgency} variant={getUrgencyVariant(item.urgency)} />
          <Badge label={item.status} variant={getStatusVariant(item.status)} />
          <Badge label={`Final ${formatScore(item.final_score)}`} variant="info" />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "14px",
            marginBottom: "20px",
          }}
        >
          <InfoBlock label="Source" value={item.source} />
          <InfoBlock label="Budget" value={item.budget || "Not available"} />
          <InfoBlock label="Country" value={item.country || "Not available"} />
          <InfoBlock label="Submission Deadline" value={formatDateTime(item.submission_deadline)} />
          <InfoBlock label="Keyword Score" value={formatScore(item.keyword_score)} />
          <InfoBlock label="Semantic Score" value={formatScore(item.semantic_score)} />
          <InfoBlock label="Bonus Score" value={formatScore(item.bonus_score)} />
          <InfoBlock label="Published Date" value={formatDateTime(item.published_date)} />
        </div>

        <div style={{ marginTop: "18px", marginBottom: "24px" }}>
          <label style={{ display: "block", marginBottom: "8px" }}>Update Status</label>
          <select
            value={item.status}
            onChange={(event) => handleStatusChange(event.target.value)}
            style={{ minWidth: "220px" }}
          >
            <option value="New">New</option>
            <option value="Reviewed">Reviewed</option>
            <option value="Shortlisted">Shortlisted</option>
            <option value="Ignored">Ignored</option>
          </select>
        </div>

        <Section title="Summary">
          <p style={{ color: "#ddd" }}>{item.summary || "No summary available."}</p>
        </Section>

        <Section title="Description">
          <p style={{ color: "#ddd", whiteSpace: "pre-wrap" }}>
            {item.description || "No description available."}
          </p>
        </Section>

        <Section title="Eligibility Requirements">
          <p style={{ color: "#ddd" }}>{item.eligibility_requirements || "Not available"}</p>
        </Section>

        <Section title="Matched Keywords">
          {item.matched_keywords?.length ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {item.matched_keywords.map((keyword) => (
                <Badge key={keyword} label={keyword} variant="neutral" />
              ))}
            </div>
          ) : (
            <p style={{ color: "#aaa" }}>No matched keywords.</p>
          )}
        </Section>

        <Section title="Why This Matched">
          <p style={{ color: "#ddd" }}>{item.why_matched || "No explanation available."}</p>
        </Section>

        {item.notice_url && (
          <div style={{ marginTop: "20px" }}>
            <a
              href={item.notice_url}
              target="_blank"
              rel="noreferrer"
              style={{ color: "#7db7ff" }}
            >
              Open original source notice
            </a>
          </div>
        )}
      </div>
    </MainLayout>
  );
}

function InfoBlock({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        background: "#171717",
        border: "1px solid #2f2f2f",
        borderRadius: "14px",
        padding: "14px",
      }}
    >
      <p style={{ margin: "0 0 6px 0", color: "#9a9a9a", fontSize: "13px" }}>{label}</p>
      <p style={{ margin: 0, color: "#f2f2f2" }}>{value}</p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: "22px" }}>
      <h3>{title}</h3>
      {children}
    </div>
  );
}
