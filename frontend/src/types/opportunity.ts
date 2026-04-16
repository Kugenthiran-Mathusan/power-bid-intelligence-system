export interface OpportunityItem {
  id: string;
  source: string;
  source_type: string;
  external_id?: string;
  title: string;
  agency?: string;
  summary?: string;
  description?: string;
  budget?: string;
  submission_deadline?: string | null;
  eligibility_requirements?: string;
  country?: string;
  notice_url: string;
  keyword_score: number;
  semantic_score: number;
  bonus_score: number;
  final_score: number;
  matched_keywords: string[];
  why_matched?: string;
  match_label: string;
  status: string;
  urgency: string;
  published_date?: string | null;
  scanned_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface OpportunitiesResponse {
  status: string;
  count: number;
  data: OpportunityItem[];
}
