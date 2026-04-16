export interface ScanLogItem {
  id: string;
  source_name: string;
  scan_status: string;
  items_fetched: number;
  items_saved: number;
  items_updated: number;
  error_message?: string | null;
  started_at?: string | null;
  finished_at?: string | null;
}

export interface SourceHealthItem {
  source_name: string;
  last_status: string;
  last_started_at?: string | null;
  last_finished_at?: string | null;
  last_error?: string | null;
  items_fetched: number;
  items_saved: number;
  items_updated: number;
}
