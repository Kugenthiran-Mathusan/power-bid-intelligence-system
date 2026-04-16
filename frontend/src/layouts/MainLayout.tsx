import type { ReactNode } from "react";
import Navbar from "../components/Navbar";

type MainLayoutProps = {
  children: ReactNode;
};

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#121212",
        color: "white",
        padding: "24px",
        fontFamily: "Arial, sans-serif",
      }}
    >
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <header style={{ marginBottom: "24px" }}>
          <h1 style={{ marginBottom: "6px" }}>DFM Power Bid Intelligence System</h1>
          <p style={{ color: "#aaa", marginTop: 0 }}>
            AI-based procurement opportunity monitoring dashboard
          </p>
        </header>

        <Navbar />

        {children}
      </div>
    </div>
  );
}
