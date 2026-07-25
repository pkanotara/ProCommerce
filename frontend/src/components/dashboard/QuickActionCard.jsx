const QuickActionCard = ({ title, children }) => {
  return (
    <div className="dash-card dash-animate-in">
      <h3 className="dash-card-title">{title}</h3>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {children}
      </div>
    </div>
  );
};

export default QuickActionCard;
