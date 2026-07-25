import { useState } from "react";
import { Link } from "react-router-dom";

const DashboardLayout = ({
  navItems = [],
  activeTab,
  onTabChange,
  onLogout,
  role = "admin",
  user,
  searchPlaceholder = "Search...",
  onSearch,
  hideTopbar = false,
  children,
  rightRail,
}) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  const roleLabel = {
    admin: "Admin",
    salesperson: "Seller",
    user: "Buyer",
  };

  const handleSearch = (e) => {
    setSearchValue(e.target.value);
    onSearch?.(e.target.value);
  };

  const handleNavClick = (key) => {
    onTabChange(key);
    setSidebarOpen(false);
  };

  return (
    <>
      {/* Mobile overlay */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? "visible" : ""}`}
        onClick={() => setSidebarOpen(false)}
      />

      <div className="dashboard-shell">
        {/* ── Sidebar ── */}
        <aside className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
          {/* Logo */}
          <div
            style={{
              padding: "20px 16px 16px",
              display: "flex",
              alignItems: "center",
              gap: "10px",
              borderBottom: "1px solid var(--border-light)",
              marginBottom: "8px",
              flexShrink: 0,
            }}
          >
            <Link
              to={role === "admin" ? "/admin-dashboard" : "/sales-dashboard"}
              style={{
                width: "32px",
                height: "32px",
                borderRadius: "var(--radius-sm)",
                background: "var(--ink)",
                color: "#fff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: "14px",
                textDecoration: "none",
                flexShrink: 0,
              }}
            >
              P
            </Link>
            <span
              className="sidebar-logo-text"
              style={{
                fontWeight: 800,
                fontSize: "15px",
                color: "var(--ink)",
                letterSpacing: "-0.02em",
              }}
            >
              Pro<span style={{ color: "var(--accent)" }}>Commerce</span>
            </span>
          </div>

          {/* Nav items */}
          <nav style={{ padding: "4px 8px", flex: 1 }}>
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => handleNavClick(item.key)}
                className={`sidebar-nav-item ${activeTab === item.key ? "active" : ""}`}
                title={item.label}
              >
                {item.icon}
                <span className="sidebar-label">{item.label}</span>
              </button>
            ))}
          </nav>

          {/* Profile section at bottom */}
          <div
            style={{
              padding: "16px",
              borderTop: "1px solid var(--border-light)",
              flexShrink: 0,
            }}
          >
            <div
              className="sidebar-profile-info"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                marginBottom: onLogout ? "10px" : "0",
              }}
            >
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  background: "var(--ink)",
                  color: "#fff",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: "12px",
                  flexShrink: 0,
                }}
              >
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <p
                  style={{
                    fontWeight: 600,
                    fontSize: "13px",
                    color: "var(--ink)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {user?.name}
                </p>
                <p
                  style={{
                    fontSize: "11px",
                    color: "var(--muted-light)",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {user?.email}
                </p>
              </div>
            </div>

            {onLogout && (
              <button
                onClick={onLogout}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "7px 10px",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#dc2626",
                  background: "var(--surface)",
                  border: "1px solid #fecaca",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "#fef2f2"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "var(--surface)"; }}
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="9" />
                </svg>
                <span className="sidebar-label">Logout</span>
              </button>
            )}
          </div>
        </aside>

        {/* ── Main content ── */}
        <main className="dashboard-main" style={hideTopbar ? { paddingTop: "24px" } : undefined}>
          {/* Topbar */}
          {!hideTopbar && (
            <div className="dashboard-topbar">
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              {/* Mobile hamburger */}
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                style={{
                  display: "none",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: "4px",
                  color: "var(--ink)",
                }}
                className="mobile-menu-btn"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M3 12h18M3 6h18M3 18h18" />
                </svg>
              </button>

              {/* Search */}
              <div style={{ position: "relative" }}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--muted-light)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  style={{
                    position: "absolute",
                    left: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                  }}
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  className="dashboard-search"
                  placeholder={searchPlaceholder}
                  value={searchValue}
                  onChange={handleSearch}
                />
              </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              {/* Settings icon */}
              <button
                style={{
                  padding: "8px",
                  borderRadius: "var(--radius-sm)",
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  color: "var(--muted)",
                  transition: "color 0.15s",
                }}
                title="Settings"
                onClick={() => onTabChange("settings")}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z" />
                </svg>
              </button>

              {/* Notifications icon */}
              <button
                style={{
                  padding: "8px",
                  borderRadius: "var(--radius-sm)",
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  color: "var(--muted)",
                  transition: "color 0.15s",
                  position: "relative",
                }}
                title="Notifications"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 01-3.46 0" />
                </svg>
                <span
                  style={{
                    position: "absolute",
                    top: "6px",
                    right: "6px",
                    width: "6px",
                    height: "6px",
                    borderRadius: "50%",
                    background: "var(--accent)",
                  }}
                />
              </button>

              {/* Profile pill */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  marginLeft: "8px",
                  paddingLeft: "16px",
                  borderLeft: "1px solid var(--border)",
                }}
              >
                <div
                  style={{
                    width: "30px",
                    height: "30px",
                    borderRadius: "50%",
                    background: "var(--ink)",
                    color: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: "11px",
                  }}
                >
                  {user?.name?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div>
                  <p
                    style={{
                      fontWeight: 600,
                      fontSize: "12px",
                      color: "var(--ink)",
                      lineHeight: 1.2,
                    }}
                  >
                    {user?.name}
                  </p>
                  <span
                    style={{
                      fontSize: "9px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      color: "var(--accent)",
                    }}
                  >
                    {roleLabel[role] || "User"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

          {/* Page content */}
          {children}
        </main>

        {/* ── Right Rail ── */}
        {rightRail && (
          <aside className="dashboard-rail" style={hideTopbar ? { paddingTop: "24px" } : undefined}>{rightRail}</aside>
        )}
      </div>

      {/* Inline style for mobile menu button visibility */}
      <style>{`
        @media (max-width: 767px) {
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </>
  );
};

export default DashboardLayout;
