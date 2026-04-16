import { useEffect, useState } from "react";
import { getSettings, runPipeline, updateSettings } from "../api/settings";
import Loading from "../components/Loading";
import MainLayout from "../layouts/MainLayout";

type SettingsForm = {
  company_name: string;
  focus_keywords_text: string;
  match_threshold: string;
  keyword_weight: string;
  semantic_weight: string;
  bonus_weight: string;
  active_sources_text: string;
  scan_frequency_hours: string;
};

export default function SettingsPage() {
  const [form, setForm] = useState<SettingsForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState("");

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = await getSettings();
      const data = response.data;

      setForm({
        company_name: data.company_name || "",
        focus_keywords_text: (data.focus_keywords || []).join(", "),
        match_threshold: String(data.match_threshold ?? ""),
        keyword_weight: String(data.keyword_weight ?? ""),
        semantic_weight: String(data.semantic_weight ?? ""),
        bonus_weight: String(data.bonus_weight ?? ""),
        active_sources_text: (data.active_sources || []).join(", "),
        scan_frequency_hours: String(data.scan_frequency_hours ?? ""),
      });
    } catch (error) {
      console.error("Failed to load settings:", error);
      setMessage("Failed to load settings.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleChange = (name: keyof SettingsForm, value: string) => {
    setForm((prev) => (prev ? { ...prev, [name]: value } : prev));
  };

  const handleSave = async () => {
    if (!form) return;

    try {
      setSaving(true);
      setMessage("");

      const payload = {
        company_name: form.company_name,
        focus_keywords: form.focus_keywords_text
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
        match_threshold: Number(form.match_threshold),
        keyword_weight: Number(form.keyword_weight),
        semantic_weight: Number(form.semantic_weight),
        bonus_weight: Number(form.bonus_weight),
        active_sources: form.active_sources_text
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
        scan_frequency_hours: Number(form.scan_frequency_hours),
      };

      await updateSettings(payload);
      setMessage("Settings saved successfully.");
      loadSettings();
    } catch (error) {
      console.error("Failed to save settings:", error);
      setMessage("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleRunPipeline = async () => {
    try {
      setRunning(true);
      setMessage("");
      await runPipeline("energy", 10);
      setMessage("Pipeline started and completed successfully.");
    } catch (error) {
      console.error("Failed to run pipeline:", error);
      setMessage("Failed to run pipeline.");
    } finally {
      setRunning(false);
    }
  };

  if (loading || !form) {
    return (
      <MainLayout>
        <Loading />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <h2>Settings</h2>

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

      <div
        style={{
          background: "#1e1e1e",
          border: "1px solid #333",
          borderRadius: "16px",
          padding: "20px",
          display: "grid",
          gap: "14px",
        }}
      >
        <input
          value={form.company_name}
          onChange={(event) => handleChange("company_name", event.target.value)}
          placeholder="Company Name"
        />

        <textarea
          value={form.focus_keywords_text}
          onChange={(event) => handleChange("focus_keywords_text", event.target.value)}
          placeholder="Focus keywords comma separated"
          rows={4}
        />

        <input
          value={form.match_threshold}
          onChange={(event) => handleChange("match_threshold", event.target.value)}
          placeholder="Match Threshold"
        />

        <input
          value={form.keyword_weight}
          onChange={(event) => handleChange("keyword_weight", event.target.value)}
          placeholder="Keyword Weight"
        />

        <input
          value={form.semantic_weight}
          onChange={(event) => handleChange("semantic_weight", event.target.value)}
          placeholder="Semantic Weight"
        />

        <input
          value={form.bonus_weight}
          onChange={(event) => handleChange("bonus_weight", event.target.value)}
          placeholder="Bonus Weight"
        />

        <input
          value={form.active_sources_text}
          onChange={(event) => handleChange("active_sources_text", event.target.value)}
          placeholder="Active Sources comma separated"
        />

        <input
          value={form.scan_frequency_hours}
          onChange={(event) => handleChange("scan_frequency_hours", event.target.value)}
          placeholder="Scan Frequency Hours"
        />

        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
          <button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save Settings"}
          </button>

          <button onClick={handleRunPipeline} disabled={running}>
            {running ? "Running..." : "Run Full Pipeline"}
          </button>
        </div>
      </div>
    </MainLayout>
  );
}
