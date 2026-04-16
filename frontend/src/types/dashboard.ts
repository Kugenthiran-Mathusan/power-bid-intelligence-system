export interface TopOpportunity {
  id: string;
  title: string;
  agency: string;
  final_score: number;
  match_label: string;
  urgency: string;
  status: string;
}

export interface DashboardStatsResponse {
  status: string;
  data: {
    totals: {
      total_opportunities: number;
      high_match: number;
      medium_match: number;
      low_match: number;
    };
    urgency: {
      urgent: number;
      upcoming: number;
      safe: number;
      expired: number;
    };
    review_status: {
      new: number;
      reviewed: number;
      shortlisted: number;
      ignored: number;
    };
    top_opportunities: TopOpportunity[];
    latest_scan: {
      source_name: string | null;
      scan_status: string | null;
      items_fetched: number;
      items_saved: number;
      items_updated: number;
      started_at: string | null;
      finished_at: string | null;
    };
  };
}

export interface SourceHealthItem {
  source_name: string;
  last_status: string;
  last_started_at: string | null;
  last_finished_at: string | null;
  last_error: string | null;
  items_fetched: number;
  items_saved: number;
  items_updated: number;
}
