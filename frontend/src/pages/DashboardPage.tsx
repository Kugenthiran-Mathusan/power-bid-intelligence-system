import { useEffect, useState } from "react";
import MainLayout from "../layouts/MainLayout";
import StatCard from "../components/StatCard";
import SectionCard from "../components/SectionCard";
import Loading from "../components/Loading";
import { getDashboardStats, getSourceHealth } from "../api/dashboard";
import type { DashboardStatsResponse, SourceHealthItem } from "../types/dashboard";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStatsResponse | null>(null);
  const [sourceHealth, setSourceHealth] = useState<SourceHealthItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const statsResponse = await getDashboardStats();
        const healthResponse = await getSourceHealth();

        setStats(statsResponse);
        setSourceHealth(healthResponse.data || []);
      } catch (error) {
        console.error("Failed to load dashboard:", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <MainLayout>
        <Loading />
      </MainLayout>
    );
  }

  if (!stats) {
    return (
      <MainLayout>
        <p>Failed to load dashboard data.</p>
      </MainLayout>
    );
  }

  const dashboard = stats.data;

  return (
    <MainLayout>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "16px",
          marginBottom: "24px",
        }}
      >
        <StatCard title="Total Opportunities" value={dashboard.totals.total_opportunities} />
        <StatCard title="High Match" value={dashboard.totals.high_match} />
        <StatCard title="Medium Match" value={dashboard.totals.medium_match} />
        <StatCard title="Low Match" value={dashboard.totals.low_match} />
        <StatCard title="Urgent" value={dashboard.urgency.urgent} />
        <StatCard title="Shortlisted" value={dashboard.review_status.shortlisted} />
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: "16px",
        }}
      >
        <SectionCard title="Top Opportunities">
          {dashboard.top_opportunities.length === 0 ? (
            <p>No opportunities found.</p>
          ) : (
            dashboard.top_opportunities.map((item) => (
              <div
                key={item.id}
                style={{
                  padding: "12px 0",
                  borderBottom: "1px solid #333",
                }}
              >
                <h4 style={{ margin: "0 0 6px 0" }}>{item.title}</h4>
                <p style={{ margin: "0 0 6px 0", color: "#bbb" }}>{item.agency}</p>
                <p style={{ margin: 0, fontSize: "14px", color: "#999" }}>
                  Score: {item.final_score} | {item.match_label} | {item.urgency} | {item.status}
                </p>
              </div>
            ))
          )}
        </SectionCard>

        <div style={{ display: "grid", gap: "16px" }}>
          <SectionCard title="Latest Scan">
            <p>Status: {dashboard.latest_scan.scan_status || "N/A"}</p>
            <p>Fetched: {dashboard.latest_scan.items_fetched}</p>
            <p>Saved: {dashboard.latest_scan.items_saved}</p>
            <p>Updated: {dashboard.latest_scan.items_updated}</p>
          </SectionCard>

          <SectionCard title="Source Health">
            {sourceHealth.length === 0 ? (
              <p>No source health data found.</p>
            ) : (
              sourceHealth.map((item) => (
                <div
                  key={item.source_name}
                  style={{
                    padding: "10px 0",
                    borderBottom: "1px solid #333",
                  }}
                >
                  <strong>{item.source_name}</strong>
                  <p style={{ margin: "6px 0", color: "#bbb" }}>Status: {item.last_status}</p>
                  <p style={{ margin: "6px 0", color: "#999", fontSize: "14px" }}>
                    Fetched: {item.items_fetched} | Saved: {item.items_saved} | Updated:{" "}
                    {item.items_updated}
                  </p>
                </div>
              ))
            )}
          </SectionCard>
        </div>
      </div>
    </MainLayout>
  );
}
