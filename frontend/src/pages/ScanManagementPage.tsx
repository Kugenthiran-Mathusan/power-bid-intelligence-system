import { useEffect, useState } from 'react';
import { getScanLogs, getSourceHealth, runFullPipeline, runSamScan } from '../api/scans';
import Btn from '../components/Btn';
import FeedbackMessage from '../components/FeedbackMessage';
import Loading from '../components/Loading';
import ScanLogsTable from '../components/ScanLogsTable';
import SourceHealthPanel from '../components/SourceHealthPanel';
import MainLayout from '../layouts/MainLayout';
import type { ScanLogItem, SourceHealthItem } from '../types/scan';

export default function ScanManagementPage() {
  const [logs,    setLogs]    = useState<ScanLogItem[]>([]);
  const [health,  setHealth]  = useState<SourceHealthItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningSam,      setRunningSam]      = useState(false);
  const [runningPipeline, setRunningPipeline] = useState(false);
  const [message,    setMessage]    = useState('');
  const [msgType,    setMsgType]    = useState<'success' | 'error' | 'info'>('info');

  const loadData = async () => {
    try {
      setLoading(true);
      const logsResponse   = await getScanLogs();
      const healthResponse = await getSourceHealth();
      setLogs(logsResponse.data || []);
      setHealth(healthResponse.data || []);
    } catch {
      setMessage('Failed to load scan data.');
      setMsgType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleRunSam = async () => {
    try {
      setRunningSam(true);
      setMessage('');
      await runSamScan('energy', 10);
      setMessage('SAM scan completed successfully.');
      setMsgType('success');
      await loadData();
    } catch {
      setMessage('Failed to run SAM scan.');
      setMsgType('error');
    } finally {
      setRunningSam(false);
    }
  };

  const handleRunPipeline = async () => {
    try {
      setRunningPipeline(true);
      setMessage('');
      await runFullPipeline('energy', 10);
      setMessage('Full pipeline completed successfully.');
      setMsgType('success');
      await loadData();
    } catch {
      setMessage('Failed to run full pipeline.');
      setMsgType('error');
    } finally {
      setRunningPipeline(false);
    }
  };

  return (
    <MainLayout>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#eef2ff', margin: 0 }}>
          Scan Management
        </h1>
        <p style={{ margin: '4px 0 0', fontSize: 14, color: '#7d8fb3' }}>
          Run scans, monitor source health, and review scan history
        </p>
      </div>

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 20 }}>
        <Btn
          variant="amber"
          loading={runningSam}
          disabled={runningSam}
          onClick={handleRunSam}
        >
          {runningSam ? 'Running SAM…' : '▶ Run SAM Scan'}
        </Btn>

        <Btn
          variant="primary"
          loading={runningPipeline}
          disabled={runningPipeline}
          onClick={handleRunPipeline}
        >
          {runningPipeline ? 'Running Pipeline…' : '⚡ Run Full Pipeline'}
        </Btn>

        <Btn variant="ghost" onClick={loadData}>
          ↺ Refresh
        </Btn>
      </div>

      {message && <FeedbackMessage message={message} type={msgType} />}

      {loading ? (
        <Loading rows={5} />
      ) : (
        <div style={{ display: 'grid', gap: 20 }}>
          {/* Source Health */}
          <div
            style={{
              background: '#101828',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 14,
              padding: '20px 22px',
            }}
          >
            <p style={{ fontWeight: 600, fontSize: 15, color: '#eef2ff', margin: '0 0 16px' }}>
              Source Health
            </p>
            <SourceHealthPanel items={health} />
          </div>

          {/* Scan History */}
          <div
            style={{
              background: '#101828',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 14,
              padding: '20px 22px',
            }}
          >
            <p style={{ fontWeight: 600, fontSize: 15, color: '#eef2ff', margin: '0 0 16px' }}>
              Scan History
            </p>
            <ScanLogsTable items={logs} />
          </div>
        </div>
      )}
    </MainLayout>
  );
}
