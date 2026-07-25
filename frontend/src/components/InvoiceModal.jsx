const InvoiceModal = ({ order, user, onClose }) => {
  if (!order) return null;

  const invoiceNo = `INV-2026-${(order._id).slice(-6).toUpperCase()}`;
  const orderDate = new Date(order.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in print:bg-white print:p-0 print:static">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-8 print:shadow-none print:border-none print:max-w-none print:max-h-none print:p-0">
        {/* Header Bar */}
        <div className="flex justify-between items-start pb-6 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-7 h-7 rounded-lg bg-slate-900 text-white font-bold flex items-center justify-center text-xs">
                P
              </div>
              <span className="font-extrabold text-base text-slate-900">ProCommerce Store</span>
            </div>
            <p className="text-xs text-slate-500">Official Tax Invoice & Payment Receipt</p>
          </div>
          <div className="text-right print:hidden">
            <button
              onClick={onClose}
              className="text-xs font-semibold text-slate-400 hover:text-slate-800 p-1"
            >
              Close ✕
            </button>
          </div>
        </div>

        {/* Invoice Metadata */}
        <div className="grid grid-cols-2 gap-4 py-6 border-b border-slate-100 text-xs">
          <div>
            <span className="text-slate-400 font-bold block uppercase tracking-wider text-[10px]">Billed To:</span>
            <p className="font-bold text-slate-900 mt-1">{user?.name || order.userId?.name || "Customer"}</p>
            <p className="text-slate-500">{user?.email || order.userId?.email}</p>
            <p className="text-slate-500">Default Delivery Address, India</p>
          </div>
          <div className="text-right">
            <span className="text-slate-400 font-bold block uppercase tracking-wider text-[10px]">Invoice Details:</span>
            <p className="font-mono font-bold text-slate-900 mt-1">{invoiceNo}</p>
            <p className="text-slate-500">Date: {orderDate}</p>
            <p className="text-emerald-700 font-semibold">Payment Status: Verified</p>
          </div>
        </div>

        {/* Items Table */}
        <div className="py-6 space-y-3">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Itemized Breakdown</h4>
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400">
                <th className="py-2 font-semibold">DESCRIPTION</th>
                <th className="py-2 font-semibold text-center">QTY</th>
                <th className="py-2 font-semibold text-right">UNIT PRICE</th>
                <th className="py-2 font-semibold text-right">TOTAL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {order.items.map((item, i) => {
                const p = item.productId || item.product;
                return (
                  <tr key={i}>
                    <td className="py-2.5 font-bold text-slate-900">{p?.name || "Product Item"}</td>
                    <td className="py-2.5 text-center text-slate-700 font-semibold">{item.quantity}</td>
                    <td className="py-2.5 text-right text-slate-600">₹{Number(item.price).toLocaleString("en-IN")}</td>
                    <td className="py-2.5 text-right font-extrabold text-slate-900">
                      ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Tax Summary & Total */}
        <div className="border-t border-slate-200 pt-4 space-y-2 text-xs text-slate-600">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-semibold text-slate-900">₹{order.totalAmount.toLocaleString("en-IN")}</span>
          </div>
          <div className="flex justify-between">
            <span>GST / Tax (Included)</span>
            <span className="font-semibold text-slate-900">₹0.00</span>
          </div>
          <div className="flex justify-between">
            <span>Express Shipping</span>
            <span className="font-semibold text-emerald-600">FREE</span>
          </div>
          <div className="flex justify-between text-base font-extrabold text-slate-900 pt-2 border-t border-slate-200">
            <span>Grand Total Paid</span>
            <span className="text-emerald-700">₹{order.totalAmount.toLocaleString("en-IN")}</span>
          </div>
        </div>

        {/* Print & Action Controls */}
        <div className="mt-8 pt-4 border-t border-slate-100 flex justify-between items-center print:hidden">
          <p className="text-[11px] text-slate-400">Computer generated document. No signature required.</p>
          <div className="flex gap-2">
            <button onClick={onClose} className="btn-secondary text-xs font-semibold">
              Cancel
            </button>
            <button onClick={handlePrint} className="btn-emerald text-xs font-semibold shadow-xs">
              Print / Save PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;
