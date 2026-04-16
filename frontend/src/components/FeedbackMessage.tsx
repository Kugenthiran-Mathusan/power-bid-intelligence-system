import type { CSSProperties } from "react";

type FeedbackType = "success" | "error" | "info";

type FeedbackMessageProps = {
  message: string;
  type?: FeedbackType;
};

const stylesByType: Record<FeedbackType, CSSProperties> = {
  success: {
    background: "#16351f",
    color: "#7ee787",
    border: "1px solid #2f6f3e",
  },
  error: {
    background: "#3a1d1d",
    color: "#ff9b9b",
    border: "1px solid #7a3434",
  },
  info: {
    background: "#16283a",
    color: "#8cc8ff",
    border: "1px solid #345b7a",
  },
};

export default function FeedbackMessage({ message, type = "info" }: FeedbackMessageProps) {
  return (
    <div
      style={{
        marginBottom: "16px",
        padding: "12px 14px",
        borderRadius: "12px",
        ...stylesByType[type],
      }}
    >
      {message}
    </div>
  );
}
