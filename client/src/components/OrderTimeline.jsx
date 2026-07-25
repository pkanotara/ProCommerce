const STEPS = [
  { key: "pending", label: "Ordered" },
  { key: "accepted", label: "Processing" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

const OrderTimeline = ({ currentStatus = "pending" }) => {
  const normalizedStatus = currentStatus.toLowerCase();
  
  // Determine step index
  const statusIndexMap = {
    pending: 0,
    accepted: 1,
    packed: 1,
    shipped: 2,
    delivered: 3,
  };

  const activeIndex = statusIndexMap[normalizedStatus] !== undefined ? statusIndexMap[normalizedStatus] : 0;
  const isCancelled = normalizedStatus === "cancelled";

  if (isCancelled) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3.5 py-2 rounded-xl font-semibold flex items-center gap-2">
        <span>Order Cancelled</span>
      </div>
    );
  }

  return (
    <div className="w-full py-2">
      <div className="flex items-center justify-between relative">
        {/* Background Connecting Line */}
        <div className="absolute left-4 right-4 top-3.5 h-0.5 bg-slate-200 -z-0" />
        
        {/* Active Line Fill */}
        <div
          className="absolute left-4 top-3.5 h-0.5 bg-emerald-600 transition-all duration-500 -z-0"
          style={{ width: `${(activeIndex / (STEPS.length - 1)) * 92}%` }}
        />

        {STEPS.map((step, idx) => {
          const isCompleted = idx <= activeIndex;
          const isCurrent = idx === activeIndex;

          return (
            <div key={step.key} className="flex flex-col items-center z-10 space-y-1">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-200 ${
                  isCompleted
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-white text-slate-400 border border-slate-300"
                } ${isCurrent ? "scale-105 ring-2 ring-emerald-100" : ""}`}
              >
                {isCompleted ? "✓" : idx + 1}
              </div>
              <span
                className={`text-[11px] font-semibold tracking-tight ${
                  isCurrent ? "text-emerald-700 font-bold" : isCompleted ? "text-slate-900" : "text-slate-400"
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTimeline;
