import { Link, useLocation } from "react-router-dom";

export default function Navbar() {
  const location = useLocation();

  const linkStyle = (path: string) => ({
    color: location.pathname === path ? "#fff" : "#aaa",
    textDecoration: "none",
    padding: "10px 14px",
    borderRadius: "10px",
    background: location.pathname === path ? "#2a2a2a" : "transparent",
    border: "1px solid #333",
  });

  return (
    <nav
      style={{
        display: "flex",
        gap: "12px",
        marginBottom: "24px",
        flexWrap: "wrap",
      }}
    >
      <Link to="/" style={linkStyle("/")}>
        Dashboard
      </Link>
      <Link to="/opportunities" style={linkStyle("/opportunities")}>
        Opportunities
      </Link>
      <Link to="/settings" style={linkStyle("/settings")}>
        Settings
      </Link>
      <Link to="/scans" style={linkStyle("/scans")}>
        Scan Management
      </Link>
    </nav>
  );
}
