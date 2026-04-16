import apiClient from "./client";

export interface OpportunityFilters {
  source?: string;
  status?: string;
  match_label?: string;
  urgency?: string;
  min_score?: number;
  keyword?: string;
}

export const getOpportunities = async (filters: OpportunityFilters = {}) => {
  const response = await apiClient.get("/opportunities", {
    params: filters,
  });
  return response.data;
};

export const updateOpportunityStatus = async (opportunityId: string, status: string) => {
  const response = await apiClient.patch(`/opportunities/${opportunityId}/status`, {
    status,
  });
  return response.data;
};

export const getOpportunityById = async (opportunityId: string) => {
  const response = await apiClient.get(`/opportunities/${opportunityId}`);
  return response.data;
};

export const getOpportunitiesExportUrl = () => {
  return `${import.meta.env.VITE_API_BASE_URL}/export/opportunities.csv`;
};
