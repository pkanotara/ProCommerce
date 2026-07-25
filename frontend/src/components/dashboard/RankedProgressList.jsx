const RankedProgressList = ({ title, items = [] }) => {
  return (
    <div className="dash-card dash-animate-in">
      <h3 className="dash-card-title">{title}</h3>

      {items.length === 0 ? (
        <div
          style={{
            padding: "24px 0",
            textAlign: "center",
            color: "var(--muted-light)",
            fontSize: "13px",
          }}
        >
          No data available
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          {items.map((item, i) => (
            <div key={i}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "baseline",
                  marginBottom: "5px",
                }}
              >
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: 500,
                    color: "var(--ink-secondary)",
                    maxWidth: "70%",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {item.label}
                </span>
                <span
                  style={{
                    fontSize: "11px",
                    fontWeight: 600,
                    color: "var(--muted)",
                  }}
                >
                  {typeof item.percentage === "number"
                    ? `${item.percentage.toFixed(1)}%`
                    : item.value}
                </span>
              </div>

              {/* Progress bar */}
              <div
                style={{
                  width: "100%",
                  height: "6px",
                  background: "var(--border-light)",
                  borderRadius: "3px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.min(item.percentage || 0, 100)}%`,
                    height: "100%",
                    background: "var(--accent)",
                    borderRadius: "3px",
                    transition: "width 0.5s cubic-bezier(0.16, 1, 0.3, 1)",
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RankedProgressList;
