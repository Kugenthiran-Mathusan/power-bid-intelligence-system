import { useEffect, useState } from 'react';
import { getSettings, runPipeline, updateSettings } from '../api/settings';
import Btn from '../components/Btn';
import FeedbackMessage from '../components/FeedbackMessage';
import Loading from '../components/Loading';
import MainLayout from '../layouts/MainLayout';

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

const fieldLabel: Record<keyof SettingsForm, string> = {
  company_name:         'Company Name',
  focus_keywords_text:  'Focus Keywords (comma-separated)',
  match_threshold:      'Match Threshold (0–1)',
  keyword_weight:       'Keyword Weight',
  semantic_weight:      'Semantic Weight',
  bonus_weight:         'Bonus Weight',
  active_sources_text:  'Active Sources (comma-separated)',
  scan_frequency_hours: 'Scan Frequency (hours)',
};

function FormRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 12, fontWeight: 600, color: '#7d8fb3', letterSpacing: '0.05em' }}>
        {label}
      </label>
      {children}
    </div>
  );
}

export default function SettingsPage() {
  const [form,    setForm]    = useState<SettingsForm | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('');
  const [msgType, setMsgType] = useState<'success' | 'error' | 'info'>('info');

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = await getSettings();
      const data = response.data;
      setForm({
        company_name:         data.company_name || '',
        focus_keywords_text:  (data.focus_keywords || []).join(', '),
        match_threshold:      String(data.match_threshold ?? ''),
        keyword_weight:       String(data.keyword_weight ?? ''),
        semantic_weight:      String(data.semantic_weight ?? ''),
        bonus_weight:         String(data.bonus_weight ?? ''),
        active_sources_text:  (data.active_sources || []).join(', '),
        scan_frequency_hours: String(data.scan_frequency_hours ?? ''),
      });
    } catch {
      setMessage('Failed to load settings.');
      setMsgType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadSettings(); }, []);

  const handleChange = (name: keyof SettingsForm, value: string) => {
    setForm(prev => (prev ? { ...prev, [name]: value } : prev));
  };

  const handleSave = async () => {
    if (!form) return;
    try {
      setSaving(true);
      setMessage('');
      await updateSettings({
        company_name:         form.company_name,
        focus_keywords:       form.focus_keywords_text.split(',').map(v => v.trim()).filter(Boolean),
        match_threshold:      Number(form.match_threshold),
        keyword_weight:       Number(form.keyword_weight),
        semantic_weight:      Number(form.semantic_weight),
        bonus_weight:         Number(form.bonus_weight),
        active_sources:       form.active_sources_text.split(',').map(v => v.trim()).filter(Boolean),
        scan_frequency_hours: Number(form.scan_frequency_hours),
      });
      setMessage('Settings saved successfully.');
      setMsgType('success');
      loadSettings();
    } catch {
      setMessage('Failed to save settings.');
      setMsgType('error');
    } finally {
      setSaving(false);
    }
  };

  const handleRunPipeline = async () => {
    try {
      setRunning(true);
      setMessage('');
      await runPipeline('energy', 10);
      setMessage('Pipeline completed successfully.');
      setMsgType('success');
    } catch {
      setMessage('Failed to run pipeline.');
      setMsgType('error');
    } finally {
      setRunning(false);
    }
  };

  if (loading || !form) {
    return <MainLayout><Loading /></MainLayout>;
  }

  return (
    <MainLayout>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#eef2ff', margin: 0 }}>Settings</h1>
        <p style={{ margin: '4px 0 0', fontSize: 14, color: '#7d8fb3' }}>
          Configure company profile, scoring weights, and scan schedule
        </p>
      </div>

      {message && <FeedbackMessage message={message} type={msgType} />}

      <div
        style={{
          background: '#101828',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 14,
          padding: '24px 26px',
          display: 'grid',
          gap: 18,
          maxWidth: 680,
        }}
      >
        <FormRow label={fieldLabel.company_name}>
          <input
            value={form.company_name}
            onChange={e => handleChange('company_name', e.target.value)}
            placeholder="e.g. DFM Power Ltd."
          />
        </FormRow>

        <FormRow label={fieldLabel.focus_keywords_text}>
          <textarea
            value={form.focus_keywords_text}
            onChange={e => handleChange('focus_keywords_text', e.target.value)}
            placeholder="energy, defense, UAV, power systems…"
            rows={3}
            style={{ resize: 'vertical' }}
          />
        </FormRow>

        <FormRow label={fieldLabel.match_threshold}>
          <input
            value={form.match_threshold}
            onChange={e => handleChange('match_threshold', e.target.value)}
            placeholder="0.5"
          />
        </FormRow>

        {/* Weights row */}
        <div>
          <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 600, color: '#7d8fb3', letterSpacing: '0.05em' }}>
            Scoring Weights (must sum to 1.0)
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            <FormRow label="Keyword">
              <input value={form.keyword_weight}  onChange={e => handleChange('keyword_weight',  e.target.value)} placeholder="0.4" />
            </FormRow>
            <FormRow label="Semantic">
              <input value={form.semantic_weight} onChange={e => handleChange('semantic_weight', e.target.value)} placeholder="0.4" />
            </FormRow>
            <FormRow label="Bonus">
              <input value={form.bonus_weight}    onChange={e => handleChange('bonus_weight',    e.target.value)} placeholder="0.2" />
            </FormRow>
          </div>
        </div>

        <FormRow label={fieldLabel.active_sources_text}>
          <input
            value={form.active_sources_text}
            onChange={e => handleChange('active_sources_text', e.target.value)}
            placeholder="sam_gov, sbir, nato"
          />
        </FormRow>

        <FormRow label={fieldLabel.scan_frequency_hours}>
          <input
            value={form.scan_frequency_hours}
            onChange={e => handleChange('scan_frequency_hours', e.target.value)}
            placeholder="24"
          />
        </FormRow>

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10, paddingTop: 4, flexWrap: 'wrap' }}>
          <Btn variant="primary" loading={saving} disabled={saving} onClick={handleSave} style={{ flex: 1, justifyContent: 'center' }}>
            {saving ? 'Saving…' : '💾 Save Settings'}
          </Btn>
          <Btn variant="amber" loading={running} disabled={running} onClick={handleRunPipeline}>
            {running ? 'Running…' : '⚡ Run Pipeline'}
          </Btn>
        </div>
      </div>
    </MainLayout>
  );
}
