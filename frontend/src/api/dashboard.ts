import apiClient from "./client";

export const getDashboardStats = async () => {
  const response = await apiClient.get("/dashboard/stats");
  return response.data;
};

export const getSourceHealth = async () => {
  const response = await apiClient.get("/sources/health");
  return response.data;
};
