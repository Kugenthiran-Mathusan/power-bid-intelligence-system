import apiClient from "./client";

export const getSettings = async () => {
  const response = await apiClient.get("/settings");
  return response.data;
};

export const updateSettings = async (payload: Record<string, unknown>) => {
  const response = await apiClient.put("/settings", payload);
  return response.data;
};

export const runPipeline = async (keyword = "energy", limit = 10) => {
  const response = await apiClient.post(`/pipeline/run?keyword=${keyword}&limit=${limit}`);
  return response.data;
};
