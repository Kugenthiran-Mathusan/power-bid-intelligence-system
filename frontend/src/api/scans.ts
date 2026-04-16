import apiClient from "./client";

export const getScanLogs = async () => {
  const response = await apiClient.get("/scan-logs");
  return response.data;
};

export const getSourceHealth = async () => {
  const response = await apiClient.get("/sources/health");
  return response.data;
};

export const runSamScan = async (keyword = "energy", limit = 10) => {
  const response = await apiClient.post(`/scans/run-sam?keyword=${keyword}&limit=${limit}`);
  return response.data;
};

export const runFullPipeline = async (keyword = "energy", limit = 10) => {
  const response = await apiClient.post(`/pipeline/run?keyword=${keyword}&limit=${limit}`);
  return response.data;
};
