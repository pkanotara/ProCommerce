import TrendPill from "./TrendPill";

const StatCard = ({ label, value, icon, trend, subtext }) => {
  return (
    <div className="stat-card dash-animate-in">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
        <span
          style={{
            fontSize: "11px",
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "var(--muted)",
          }}
        >
          {label}
        </span>
        {icon && (
          <div
            style={{
              width: "34px",
              height: "34px",
              borderRadius: "10px",
              background: "var(--surface)",
              color: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid var(--border-light)",
            }}
          >
            {icon}
          </div>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: "10px", flexWrap: "wrap" }}>
        <span
          style={{
            fontSize: "26px",
            fontWeight: 800,
            color: "var(--ink)",
            lineHeight: 1.1,
            letterSpacing: "-0.03em",
          }}
        >
          {value}
        </span>
        {trend && (
          <TrendPill value={trend.value} direction={trend.direction} />
        )}
      </div>

      {subtext && (
        <p style={{ fontSize: "11px", color: "var(--muted-light)", marginTop: "6px", fontWeight: 500 }}>
          {subtext}
        </p>
      )}
    </div>
  );
};

export default StatCard;
