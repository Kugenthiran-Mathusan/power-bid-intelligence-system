import { useCallback, useEffect, useState } from "react";
import {
  getOpportunities,
  getOpportunitiesExportUrl,
  updateOpportunityStatus,
} from "../api/opportunities";
import FeedbackMessage from "../components/FeedbackMessage";
import Loading from "../components/Loading";
import OpportunityCard from "../components/OpportunityCard";
import OpportunityFilters from "../components/OpportunityFilters";
import MainLayout from "../layouts/MainLayout";
import type { OpportunityItem } from "../types/opportunity";

const initialFilters = {
  source: "",
  status: "",
  match_label: "",
  urgency: "",
  keyword: "",
  min_score: "",
};

export default function OpportunitiesPage() {
  const [items, setItems] = useState<OpportunityItem[]>([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error" | "info">("info");

  const loadOpportunities = useCallback(async (customFilters = initialFilters) => {
    try {
      setLoading(true);

      const params: Record<string, string | number> = {};
      if (customFilters.source) params.source = customFilters.source;
      if (customFilters.status) params.status = customFilters.status;
      if (customFilters.match_label) params.match_label = customFilters.match_label;
      if (customFilters.urgency) params.urgency = customFilters.urgency;
      if (customFilters.keyword) params.keyword = customFilters.keyword;
      if (customFilters.min_score) params.min_score = Number(customFilters.min_score);

      const response = await getOpportunities(params);
      setItems(response.data || []);
    } catch (error) {
      console.error("Failed to load opportunities:", error);
      setMessage("Failed to load opportunities.");
      setMessageType("error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOpportunities();
  }, [loadOpportunities]);

  const handleChange = (name: string, value: string) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleApply = () => {
    setMessage("Filters applied.");
    setMessageType("info");
    loadOpportunities(filters);
  };

  const handleReset = () => {
    setFilters(initialFilters);
    setMessage("Filters reset.");
    setMessageType("info");
    loadOpportunities(initialFilters);
  };

  const handleStatusChange = async (id: string, status: string) => {
    try {
      await updateOpportunityStatus(id, status);
      setMessage(`Status updated to ${status}.`);
      setMessageType("success");
      loadOpportunities(filters);
    } catch (error) {
      console.error("Failed to update status:", error);
      setMessage("Failed to update opportunity status.");
      setMessageType("error");
    }
  };

  return (
    <MainLayout>
      <h2>Opportunities</h2>

      <div style={{ marginBottom: "16px" }}>
        <a
          href={getOpportunitiesExportUrl()}
          target="_blank"
          rel="noreferrer"
          style={{
            display: "inline-block",
            background: "#1e1e1e",
            color: "white",
            border: "1px solid #333",
            borderRadius: "10px",
            padding: "10px 14px",
            textDecoration: "none",
          }}
        >
          Export CSV
        </a>
      </div>

      {message && <FeedbackMessage message={message} type={messageType} />}

      <OpportunityFilters
        filters={filters}
        onChange={handleChange}
        onApply={handleApply}
        onReset={handleReset}
      />

      {loading ? (
        <Loading />
      ) : items.length === 0 ? (
        <p>No opportunities found.</p>
      ) : (
        items.map((item) => (
          <OpportunityCard key={item.id} item={item} onStatusChange={handleStatusChange} />
        ))
      )}
    </MainLayout>
  );
}
