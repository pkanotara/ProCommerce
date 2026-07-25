import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const timeRangeOptions = [
  { value: "week", label: "This Week" },
  { value: "month", label: "This Month" },
  { value: "year", label: "This Year" },
];

const formatCurrency = (val) =>
  `\u20B9${Number(val).toLocaleString("en-IN")}`;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div
      style={{
        background: "var(--ink)",
        color: "#fff",
        padding: "8px 12px",
        borderRadius: "var(--radius-sm)",
        fontSize: "12px",
        lineHeight: 1.5,
        boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.3)",
      }}
    >
      <p style={{ fontWeight: 600, marginBottom: "2px", color: "#94a3b8" }}>{label}</p>
      <p style={{ fontWeight: 700, color: "#ffffff" }}>
        {formatCurrency(payload[0].value)}
      </p>
    </div>
  );
};

const LineChartCard = ({
  title,
  data = [],
  timeRange = "month",
  onTimeRangeChange,
  accentColor = "#2563eb",
  valueKey = "revenue",
  labelKey = "date",
}) => {
  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    const parts = dateStr.split("-");
    if (parts.length === 2) {
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      return months[parseInt(parts[1], 10) - 1] || dateStr;
    }
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  const chartData = data.map((d) => ({
    ...d,
    displayDate: formatDate(d[labelKey]),
  }));

  const hasData = chartData.length > 0 && chartData.some((d) => (d[valueKey] || 0) > 0);

  return (
    <div className="dash-card dash-animate-in">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <div>
          <h3 className="dash-card-title" style={{ marginBottom: 0 }}>
            {title}
          </h3>
          <p style={{ fontSize: "11px", color: "var(--muted)", marginTop: "2px" }}>
            Track revenue fluctuations over time
          </p>
        </div>
        {onTimeRangeChange && (
          <select
            value={timeRange}
            onChange={(e) => onTimeRangeChange(e.target.value)}
            style={{
              fontSize: "12px",
              fontWeight: 600,
              color: "var(--ink-secondary)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)",
              padding: "6px 12px",
              background: "var(--card-bg)",
              cursor: "pointer",
              outline: "none",
            }}
          >
            {timeRangeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        )}
      </div>

      <div style={{ width: "100%", height: 230 }}>
        {hasData ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentColor} stopOpacity={0.25} />
                  <stop offset="95%" stopColor={accentColor} stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border-light)"
                vertical={false}
              />
              <XAxis
                dataKey="displayDate"
                tick={{ fontSize: 11, fill: "var(--muted)" }}
                axisLine={{ stroke: "var(--border)" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--muted)" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => (v >= 1000 ? `\u20B9${(v / 1000).toFixed(0)}k` : `\u20B9${v}`)}
                width={55}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey={valueKey}
                stroke={accentColor}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#revenueGradient)"
                dot={{ r: 3, fill: accentColor, strokeWidth: 0 }}
                activeDot={{ r: 6, fill: accentColor, strokeWidth: 2, stroke: "#fff" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div
            style={{
              height: "100%",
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
              <path d="M3 3v18h18" />
              <path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3" />
            </svg>
            <p style={{ fontSize: "13px", fontWeight: 600, color: "var(--ink-secondary)", marginTop: "8px" }}>
              No revenue recordings yet
            </p>
            <p style={{ fontSize: "11px", color: "var(--muted)", marginTop: "2px" }}>
              Sales data will populate here automatically as orders are placed.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LineChartCard;
