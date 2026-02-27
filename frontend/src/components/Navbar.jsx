import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout, isAuth } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  function handleLogout() {
    logout();
    navigate("/login");
  }

  const link = (to, label) => (
    <Link
      to={to}
      style={{
        color: pathname === to ? "var(--primary)" : "var(--text-muted)",
        fontWeight: pathname === to ? 600 : 400,
        fontSize: 14,
        transition: "color 0.2s",
      }}
    >
      {label}
    </Link>
  );

  return (
    <nav
      style={{
        background: "var(--surface)",
        borderBottom: "1px solid var(--border)",
        padding: "0 24px",
        height: 60,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        position: "sticky",
        top: 0,
        zIndex: 100,
      }}
    >
      <Link to="/" style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 20, fontWeight: 700, color: "var(--primary)" }}>
          ▲ MicroStore
        </span>
      </Link>

      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        {link("/products", "Products")}
        {isAuth && link("/rooms", "Live Rooms")}

        {isAuth ? (
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 13, color: "var(--text-muted)" }}>
              {user?.name || user?.email}
            </span>
            <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <div style={{ display: "flex", gap: 10 }}>
            <Link to="/login" className="btn btn-secondary btn-sm">Login</Link>
            <Link to="/register" className="btn btn-primary btn-sm">Sign Up</Link>
          </div>
        )}
      </div>
    </nav>
  );
}
