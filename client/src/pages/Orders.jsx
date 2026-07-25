import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import OrderTimeline from "../components/OrderTimeline";
import InvoiceModal from "../components/InvoiceModal";

const Orders = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get("/orders/mine");
      setOrders(res.data.orders || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    if (!confirm("Are you sure you want to cancel this order?")) return;
    try {
      await api.put(`/orders/${orderId}/status`, { status: "cancelled" });
      fetchOrders();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to cancel order");
    }
  };

  const handleRequestReturn = (orderId) => {
    alert(`Return request submitted for Order #${String(orderId).slice(-8).toUpperCase()}. Support team will contact you shortly.`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="page-container max-w-4xl animate-fade-in min-h-[75vh]">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">My Orders & Purchases</h1>
          <p className="text-slate-500 text-xs mt-0.5">
            Track order fulfillment progress, download official tax invoices, or manage returns
          </p>
        </div>
        <Link to="/" className="text-xs font-semibold text-emerald-600 hover:underline">
          ← Shop Catalog
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="dash-card bg-white rounded-2xl p-16 text-center border border-slate-200/80 space-y-4 max-w-md mx-auto my-8">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center text-2xl font-bold">
            📦
          </div>
          <p className="text-slate-900 font-bold text-lg">No order history found</p>
          <p className="text-slate-500 text-xs">
            Your purchase records will appear here after completing checkout.
          </p>
          <Link to="/" className="inline-block px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors">
            Start Shopping Catalog
          </Link>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {orders.map((order) => (
            <div key={order._id} className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center pb-3 border-b border-slate-100 gap-2">
                <div>
                  <div className="flex items-center gap-3">
                    <span className="font-extrabold text-slate-900 text-base">Order #{String(order._id).slice(-8).toUpperCase()}</span>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                      {order.status || "Pending"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  {order.status === "delivered" ? (
                    <button onClick={() => handleRequestReturn(order._id)} className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs">
                      Request Return
                    </button>
                  ) : order.status === "pending" ? (
                    <button onClick={() => handleCancelOrder(order._id)} className="text-red-600 font-semibold text-xs hover:underline px-2">
                      Cancel Order
                    </button>
                  ) : null}

                  <button
                    onClick={() => setSelectedInvoiceOrder(order)}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-bold text-xs"
                  >
                    Tax Invoice
                  </button>
                </div>
              </div>

              {/* 4-Step Progress Tracker */}
              <OrderTimeline currentStatus={order.status || "pending"} />

              {/* Order Items */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                {order.items.map((item, idx) => {
                  const p = item.productId || item.product;
                  return (
                    <div
                      key={idx}
                      className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0 text-xs"
                    >
                      {p?.images?.[0] && (
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          className="w-12 h-12 object-cover rounded-xl border border-slate-200 bg-[#f8fafc]"
                        />
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-900 truncate">
                          {p?.name || item.name || "Product Item"}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Qty: {item.quantity} · ₹{Number(item.price || 0).toLocaleString("en-IN")} each
                        </p>
                      </div>
                      <span className="font-extrabold text-slate-900">
                        ₹{((item.price || 0) * item.quantity).toLocaleString("en-IN")}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between items-center pt-3 border-t border-slate-100 text-xs">
                <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Total Paid Amount</span>
                <span className="text-base font-extrabold text-slate-900">
                  ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Invoice Modal */}
      {selectedInvoiceOrder && (
        <InvoiceModal
          order={selectedInvoiceOrder}
          user={user}
          onClose={() => setSelectedInvoiceOrder(null)}
        />
      )}
    </div>
  );
};

export default Orders;
