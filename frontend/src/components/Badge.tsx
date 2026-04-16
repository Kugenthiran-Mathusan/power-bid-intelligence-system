type BadgeVariant = "default" | "success" | "warning" | "danger" | "info" | "neutral";

type BadgeProps = {
  label: string;
  variant?: BadgeVariant;
};

const getBadgeStyles = (variant: BadgeVariant) => {
  switch (variant) {
    case "success":
      return {
        background: "#16351f",
        color: "#7ee787",
        border: "1px solid #2f6f3e",
      };
    case "warning":
      return {
        background: "#3a2d12",
        color: "#f2cc60",
        border: "1px solid #6e5620",
      };
    case "danger":
      return {
        background: "#3a1d1d",
        color: "#ff9b9b",
        border: "1px solid #7a3434",
      };
    case "info":
      return {
        background: "#16283a",
        color: "#8cc8ff",
        border: "1px solid #345b7a",
      };
    case "neutral":
      return {
        background: "#2a2a2a",
        color: "#d0d0d0",
        border: "1px solid #444",
      };
    default:
      return {
        background: "#262626",
        color: "#ffffff",
        border: "1px solid #444",
      };
  }
};

export default function Badge({ label, variant = "default" }: BadgeProps) {
  const styles = getBadgeStyles(variant);

  return (
    <span
      style={{
        display: "inline-block",
        padding: "6px 10px",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: 600,
        lineHeight: 1,
        ...styles,
      }}
    >
      {label}
    </span>
  );
}
