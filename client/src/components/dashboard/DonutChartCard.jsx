import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const RADIAN = Math.PI / 180;

const DonutChartCard = ({ title, data = [] }) => {
  const total = data.reduce((sum, d) => sum + d.value, 0);

  const renderLabel = ({
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    percent,
  }) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * RADIAN);
    const y = cy + radius * Math.sin(-midAngle * RADIAN);

    if (percent < 0.08) return null;

    return (
      <text
        x={x}
        y={y}
        fill="#fff"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={11}
        fontWeight={700}
      >
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="dash-card dash-animate-in">
      <div style={{ marginBottom: "16px" }}>
        <h3 className="dash-card-title" style={{ marginBottom: 0 }}>
          {title}
        </h3>
        <p style={{ fontSize: "11px", color: "var(--muted)", marginTop: "2px" }}>
          Breakdown by fulfillment status
        </p>
      </div>

      {data.length > 0 && total > 0 ? (
        <>
          <div style={{ width: "100%", height: 160 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  dataKey="value"
                  labelLine={false}
                  label={renderLabel}
                  strokeWidth={3}
                  stroke="var(--card-bg)"
                >
                  {data.map((entry, index) => (
                    <Cell key={index} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "12px" }}>
            {data.map((entry, i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  fontSize: "12px",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <span
                    style={{
                      width: "8px",
                      height: "8px",
                      borderRadius: "50%",
                      background: entry.color,
                      flexShrink: 0,
                    }}
                  />
                  <span style={{ color: "var(--muted)", fontWeight: 500 }}>
                    {entry.name}
                  </span>
                </div>
                <span style={{ fontWeight: 600, color: "var(--ink)" }}>
                  {total > 0 ? `${((entry.value / total) * 100).toFixed(1)}% (${entry.value})` : "0%"}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div
          style={{
            height: "200px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--muted-light)",
            background: "var(--surface)",
            borderRadius: "var(--radius-sm)",
            border: "1px dashed var(--border)",
            padding: "20px",
            textAlign: "center",
          }}
        >
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="var(--muted-light)" strokeWidth="1.5" strokeLinecap="round">
            <circle cx="12" cy="12" r="10" />
            <path d="M12 2a10 10 0 0 1 10 10" />
          </svg>
          <p style={{ fontSize: "13px", fontWeight: 600, color: "var(--ink-secondary)", marginTop: "8px" }}>
            No status breakdown available
          </p>
          <p style={{ fontSize: "11px", color: "var(--muted)", marginTop: "2px" }}>
            Fulfillment statuses will display when customer orders are received.
          </p>
        </div>
      )}
    </div>
  );
};

export default DonutChartCard;
