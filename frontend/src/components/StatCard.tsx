type StatCardProps = {
  title: string;
  value: number | string;
};

export default function StatCard({ title, value }: StatCardProps) {
  return (
    <div
      style={{
        background: "#1e1e1e",
        borderRadius: "16px",
        padding: "20px",
        border: "1px solid #333",
      }}
    >
      <p style={{ margin: 0, fontSize: "14px", color: "#aaa" }}>{title}</p>
      <h2 style={{ marginTop: "10px", marginBottom: 0 }}>{value}</h2>
    </div>
  );
}
