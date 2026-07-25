const TrendPill = ({ value, direction = "flat" }) => {
  if (value === undefined || value === null) return null;

  const config = {
    up: {
      bg: "var(--trend-up-bg)",
      color: "var(--trend-up-text)",
      arrow: (
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M5 2L8 6H2L5 2Z" fill="currentColor" />
        </svg>
      ),
    },
    down: {
      bg: "var(--trend-down-bg)",
      color: "var(--trend-down-text)",
      arrow: (
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M5 8L2 4H8L5 8Z" fill="currentColor" />
        </svg>
      ),
    },
    flat: {
      bg: "var(--trend-flat-bg)",
      color: "var(--trend-flat-text)",
      arrow: (
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
          <path d="M2 5H8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      ),
    },
  };

  const c = config[direction] || config.flat;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "3px",
        padding: "2px 7px",
        borderRadius: "9999px",
        fontSize: "10px",
        fontWeight: 600,
        lineHeight: 1,
        background: c.bg,
        color: c.color,
      }}
    >
      {c.arrow}
      {typeof value === "number" ? `${Math.abs(value).toFixed(1)}%` : value}
    </span>
  );
};

export default TrendPill;
