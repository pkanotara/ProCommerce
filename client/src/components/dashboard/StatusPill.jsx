const statusConfig = {
  pending: { bg: "var(--status-pending-bg)", color: "var(--status-pending-text)" },
  processing: { bg: "var(--status-processing-bg)", color: "var(--status-processing-text)" },
  accepted: { bg: "var(--status-accepted-bg)", color: "var(--status-accepted-text)" },
  packed: { bg: "var(--status-packed-bg)", color: "var(--status-packed-text)" },
  shipped: { bg: "var(--status-shipped-bg)", color: "var(--status-shipped-text)" },
  delivered: { bg: "var(--status-delivered-bg)", color: "var(--status-delivered-text)" },
  cancelled: { bg: "var(--status-cancelled-bg)", color: "var(--status-cancelled-text)" },
};

const StatusPill = ({ status }) => {
  const normalized = (status || "pending").toLowerCase();
  const config = statusConfig[normalized] || statusConfig.pending;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: "3px 10px",
        borderRadius: "9999px",
        fontSize: "10px",
        fontWeight: 700,
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        background: config.bg,
        color: config.color,
        whiteSpace: "nowrap",
      }}
    >
      {normalized.charAt(0).toUpperCase() + normalized.slice(1)}
    </span>
  );
};

export default StatusPill;
