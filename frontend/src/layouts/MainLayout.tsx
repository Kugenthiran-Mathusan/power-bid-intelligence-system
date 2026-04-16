import { type ReactNode, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Sidebar from '../components/Sidebar';
import { getSourceHealth } from '../api/dashboard';

import { timeAgo } from '../utils/format';

interface MainLayoutProps {
  children: ReactNode;
}

type SourceStatus = 'success' | 'warning' | 'failed' | 'unknown';

interface SidebarSource {
  name: string;
  status: SourceStatus;
}

function mapStatus(s?: string): SourceStatus {
  if (!s) return 'unknown';
  const l = s.toLowerCase();
  if (l === 'success') return 'success';
  if (l === 'warning') return 'warning';
  if (l === 'failed' || l === 'error') return 'failed';
  return 'unknown';
}

export default function MainLayout({ children }: MainLayoutProps) {
  const location = useLocation();
  const [sources, setSources] = useState<SidebarSource[]>([]);
  const [lastScanTime, setLastScanTime] = useState<string | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  // Scroll to top on route change
  useEffect(() => {
    if (contentRef.current) contentRef.current.scrollTop = 0;
  }, [location.pathname]);

  useEffect(() => {
    getSourceHealth()
      .then(items => {
        setSources(
          items.map((item: { source_name: string; last_status?: string }) => ({
            name: item.source_name,
            status: mapStatus(item.last_status),
          }))
        );
        // Pick the most recent scan time from any source
        const times = items
          .map((i: { last_finished_at?: string }) => i.last_finished_at)
          .filter(Boolean) as string[];
        if (times.length > 0) {
          const latest = times.sort().at(-1);
          setLastScanTime(timeAgo(latest));
        }
      })
      .catch(() => {/* no-op if API not running */});
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-primary)' }}>
      <TopBar lastScanTime={lastScanTime} />
      <Sidebar sources={sources} />

      {/* Content area — offset for topbar + sidebar */}
      <main
        ref={contentRef}
        style={{
          marginTop: 'var(--topbar-h)',
          marginLeft: 'var(--sidebar-w)',
          minHeight: 'calc(100vh - var(--topbar-h))',
          padding: '28px 32px',
          transition: 'margin-left var(--transition-normal)',
          overflowX: 'hidden',
        }}
      >
        <div
          key={location.pathname}
          className="page-enter"
          style={{ maxWidth: 1280 }}
        >
          {children}
        </div>
      </main>
    </div>
  );
}
