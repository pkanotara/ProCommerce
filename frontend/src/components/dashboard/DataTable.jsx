import StatusPill from "./StatusPill";

const DataTable = ({
  title,
  columns = [],
  rows = [],
  viewAllLabel = "View all",
  onViewAll,
  emptyMessage = "No data yet",
}) => {
  return (
    <div className="dash-card dash-animate-in">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
        }}
      >
        <h3 className="dash-card-title" style={{ marginBottom: 0 }}>
          {title}
        </h3>
        {onViewAll && rows.length > 0 && (
          <button
            onClick={onViewAll}
            style={{
              fontSize: "12px",
              fontWeight: 600,
              color: "var(--accent)",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: 0,
            }}
          >
            {viewAllLabel}
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <div
          style={{
            padding: "40px 0",
            textAlign: "center",
            color: "var(--muted-light)",
            fontSize: "13px",
          }}
        >
          {emptyMessage}
        </div>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {columns.map((col, i) => (
                  <th
                    key={i}
                    style={{
                      fontSize: "10px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      color: "var(--muted-light)",
                      padding: "0 0 12px 0",
                      textAlign: col.align || "left",
                      borderBottom: "1px solid var(--border)",
                    }}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr key={ri}>
                  {columns.map((col, ci) => {
                    const val = row[col.key];
                    return (
                      <td
                        key={ci}
                        style={{
                          fontSize: "13px",
                          padding: "12px 0",
                          textAlign: col.align || "left",
                          borderBottom:
                            ri < rows.length - 1
                              ? "1px solid var(--border-light)"
                              : "none",
                          color: col.bold ? "var(--ink)" : "var(--muted)",
                          fontWeight: col.bold ? 600 : 400,
                        }}
                      >
                        {col.type === "status" ? (
                          <StatusPill status={val} />
                        ) : (
                          val
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default DataTable;
