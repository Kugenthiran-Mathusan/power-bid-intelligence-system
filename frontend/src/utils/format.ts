export const formatDateTime = (value?: string | null) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString();
};

export const formatScore = (value?: number | null) => {
  if (value === undefined || value === null) return "0.00";
  return value.toFixed(2);
};
