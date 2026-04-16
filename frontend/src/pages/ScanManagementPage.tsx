import { useEffect, useState } from "react";
import { getScanLogs, getSourceHealth, runFullPipeline, runSamScan } from "../api/scans";
import Loading from "../components/Loading";
import ScanLogsTable from "../components/ScanLogsTable";
import SectionCard from "../components/SectionCard";
import SourceHealthPanel from "../components/SourceHealthPanel";
import MainLayout from "../layouts/MainLayout";
import type { ScanLogItem, SourceHealthItem } from "../types/scan";

export default function ScanManagementPage() {
  const [logs, setLogs] = useState<ScanLogItem[]>([]);
  const [health, setHealth] = useState<SourceHealthItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningSam, setRunningSam] = useState(false);
  const [runningPipeline, setRunningPipeline] = useState(false);
  const [message, setMessage] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      const logsResponse = await getScanLogs();
      const healthResponse = await getSourceHealth();

      setLogs(logsResponse.data || []);
      setHealth(healthResponse.data || []);
    } catch (error) {
      console.error("Failed to load scan management data:", error);
      setMessage("Failed to load scan data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRunSam = async () => {
    try {
      setRunningSam(true);
      setMessage("");
      await runSamScan("energy", 10);
      setMessage("SAM scan completed successfully.");
      await loadData();
    } catch (error) {
      console.error("Failed to run SAM scan:", error);
      setMessage("Failed to run SAM scan.");
    } finally {
      setRunningSam(false);
    }
  };

  const handleRunPipeline = async () => {
    try {
      setRunningPipeline(true);
      setMessage("");
      await runFullPipeline("energy", 10);
      setMessage("Full pipeline completed successfully.");
      await loadData();
    } catch (error) {
      console.error("Failed to run full pipeline:", error);
      setMessage("Failed to run full pipeline.");
    } finally {
      setRunningPipeline(false);
    }
  };

  return (
    <MainLayout>
      <h2>Scan Management</h2>

      {message && (
        <div
          style={{
            marginBottom: "16px",
            padding: "12px",
            borderRadius: "10px",
            background: "#1e1e1e",
            border: "1px solid #333",
          }}
        >
          {message}
        </div>
      )}

      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "20px" }}>
        <button onClick={handleRunSam} disabled={runningSam}>
          {runningSam ? "Running SAM..." : "Run SAM Scan"}
        </button>

        <button onClick={handleRunPipeline} disabled={runningPipeline}>
          {runningPipeline ? "Running Pipeline..." : "Run Full Pipeline"}
        </button>

        <button onClick={loadData}>Refresh</button>
      </div>

      {loading ? (
        <Loading />
      ) : (
        <div style={{ display: "grid", gap: "20px" }}>
          <SectionCard title="Source Health">
            <SourceHealthPanel items={health} />
          </SectionCard>

          <SectionCard title="Recent Scan Logs">
            <ScanLogsTable items={logs} />
          </SectionCard>
        </div>
      )}
    </MainLayout>
  );
}
