import { useEffect, useState } from "react";
import { Link, useLocation, Navigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import ProductCard from "../components/ProductCard";
import InvoiceModal from "../components/InvoiceModal";
import OrderTimeline from "../components/OrderTimeline";

const UserDashboard = () => {
  const { user, updateProfile } = useAuth();
  const location = useLocation();

  if (user?.role?.toLowerCase() === "admin") {
    return <Navigate to="/admin-dashboard" replace />;
  }
  if (user?.role?.toLowerCase() === "salesperson") {
    return <Navigate to="/sales-dashboard" replace />;
  }

  const [orders, setOrders] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [cart, setCart] = useState({ items: [] });
  const [loading, setLoading] = useState(true);

  // Tab State (defaults to profile if query tab=profile or tab=addresses)
  const [tab, setTab] = useState("overview");

  // Edit Mode state for My Profile
  const [isEditing, setIsEditing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSuccessMsg, setProfileSuccessMsg] = useState("");
  const [profileErrorMsg, setProfileErrorMsg] = useState("");

  // Profile Form state
  const [profileForm, setProfileForm] = useState({
    name: "",
    email: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    zip: "",
    country: "",
  });

  // Sync profile form when user object updates
  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        email: user.email || "",
        phone: user.phone || "+91 98765 43210",
        street: user.street || "123 Green Park Extension",
        city: user.city || "New Delhi",
        state: user.state || "Delhi",
        zip: user.zip || "110016",
        country: user.country || "India",
      });
    }
  }, [user]);

  // Handle URL query parameters (e.g. /user-dashboard?tab=profile or ?tab=addresses)
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const queryTab = params.get("tab");
    if (queryTab && ["overview", "orders", "wishlist", "profile", "addresses"].includes(queryTab)) {
      setTab(queryTab);
    }
  }, [location.search]);

  // Invoice modal state
  const [selectedInvoiceOrder, setSelectedInvoiceOrder] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [ordersRes, wishlistRes, cartRes] = await Promise.allSettled([
        api.get("/orders/mine"),
        api.get("/wishlist"),
        api.get("/cart"),
      ]);

      if (ordersRes.status === "fulfilled") {
        setOrders(ordersRes.value.data.orders || []);
      }
      if (wishlistRes.status === "fulfilled") {
        setWishlist(wishlistRes.value.data.wishlist || []);
      }
      if (cartRes.status === "fulfilled") {
        setCart(cartRes.value.data.cart || { items: [] });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Save profile changes directly to MongoDB & AuthContext
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSuccessMsg("");
    setProfileErrorMsg("");

    try {
      await updateProfile(profileForm);
      setProfileSuccessMsg("Profile and default address saved successfully to MongoDB.");
      setIsEditing(false);
      setTimeout(() => setProfileSuccessMsg(""), 3500);
    } catch (err) {
      setProfileErrorMsg(err.response?.data?.message || "Failed to save profile changes");
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const dateJoined = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", { month: "long", year: "numeric" })
    : "July 2026";

  const sidebarTabs = [
    { key: "overview", label: "Overview" },
    { key: "profile", label: "My Profile" },
    { key: "orders", label: `My Orders (${orders.length})` },
    { key: "wishlist", label: `Wishlist (${wishlist.length})` },
    { key: "addresses", label: "Addresses" },
  ];

  return (
    <div className="page-container max-w-7xl animate-fade-in min-h-[75vh]">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* ── Left Sidebar ── */}
        <div className="lg:col-span-1 space-y-4">
          {/* Account Profile Box */}
          <div className="dash-card bg-white rounded-2xl p-5 border border-slate-200/80 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-slate-900 text-white font-extrabold text-base flex items-center justify-center border-2 border-emerald-500 shadow-xs">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-900 text-sm truncate">{user?.name}</p>
                <p className="text-[11px] text-slate-500 truncate">{user?.email}</p>
              </div>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>Account Status</span>
              <span className="font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100">
                Verified Buyer
              </span>
            </div>
          </div>

          {/* Navigation Sidebar Tabs */}
          <div className="dash-card bg-white rounded-2xl p-2 border border-slate-200/80 space-y-1">
            {sidebarTabs.map((t) => (
              <button
                key={t.key}
                onClick={() => {
                  setTab(t.key);
                  setIsEditing(false);
                }}
                className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                  tab === t.key
                    ? "bg-slate-900 text-white font-bold"
                    : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Main Content Column ── */}
        <div className="lg:col-span-3 space-y-6">
          {/* Success / Error Banners */}
          {profileSuccessMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs px-4 py-3 rounded-2xl font-bold animate-fade-in">
              ✓ {profileSuccessMsg}
            </div>
          )}
          {profileErrorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 rounded-2xl font-bold animate-fade-in">
              ⚠️ {profileErrorMsg}
            </div>
          )}

          {/* ── Overview Tab ── */}
          {tab === "overview" && (
            <div className="space-y-6 animate-fade-in">
              <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">Account Overview</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Logged in as {user?.email} · Member since {dateJoined}
                  </p>
                </div>
                <Link to="/" className="text-xs font-semibold text-emerald-600 hover:underline">
                  ← Back to Store Catalog
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="dash-card bg-white rounded-2xl p-5 border border-slate-200/80 text-center">
                  <p className="text-2xl font-extrabold text-slate-900">{orders.length}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">Total Orders</p>
                </div>
                <div className="dash-card bg-white rounded-2xl p-5 border border-slate-200/80 text-center">
                  <p className="text-2xl font-extrabold text-emerald-600">
                    {orders.filter((o) => o.status === "pending" || !o.paymentVerified).length}
                  </p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">Active Orders</p>
                </div>
                <div className="dash-card bg-white rounded-2xl p-5 border border-slate-200/80 text-center">
                  <p className="text-2xl font-extrabold text-slate-900">{wishlist.length}</p>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">Saved Wishlist</p>
                </div>
              </div>
            </div>
          )}

          {/* ── My Profile Tab (Dedicated Read-Only Cards + Edit Profile Toggle) ── */}
          {tab === "profile" && (
            <div className="space-y-6 animate-fade-in">
              <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 tracking-tight">My Profile & Personal Settings</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Manage your personal information, contact details, and default delivery address
                  </p>
                </div>
                {!isEditing ? (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors shadow-xs"
                  >
                    Edit Profile
                  </button>
                ) : (
                  <button
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>

              {!isEditing ? (
                /* READ-ONLY CARDS VIEW */
                <div className="space-y-6">
                  {/* Personal Info Read-Only Card */}
                  <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4">
                    <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
                      <span className="text-base">👤</span> Personal Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Full Name</span>
                        <span className="font-extrabold text-slate-900 text-sm">{user?.name}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Email Address</span>
                        <span className="font-extrabold text-slate-900 text-sm">{user?.email}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Mobile Number</span>
                        <span className="font-bold text-slate-800 text-xs">{profileForm.phone}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Date Joined</span>
                        <span className="font-bold text-slate-800 text-xs">{dateJoined}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Account Role</span>
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 uppercase text-[10px]">
                          {user?.role || "Buyer"}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Default Address Read-Only Card */}
                  <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4">
                    <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100 flex items-center gap-2">
                      <span className="text-base">📍</span> Default Delivery Address
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="sm:col-span-2">
                        <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Street Address</span>
                        <span className="font-bold text-slate-900">{profileForm.street}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">City</span>
                        <span className="font-bold text-slate-800">{profileForm.city}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">State</span>
                        <span className="font-bold text-slate-800">{profileForm.state}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Postal Code</span>
                        <span className="font-bold text-slate-800">{profileForm.zip}</span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Country</span>
                        <span className="font-bold text-slate-800">{profileForm.country}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* EDIT MODE FORM */
                <form onSubmit={handleSaveProfile} className="space-y-6">
                  <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4">
                    <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
                      Edit Personal Information
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Full Name</label>
                        <input
                          type="text"
                          className="input-field text-xs"
                          value={profileForm.name}
                          onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Email Address</label>
                        <input
                          type="email"
                          className="input-field text-xs"
                          value={profileForm.email}
                          onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Mobile Number</label>
                        <input
                          type="text"
                          className="input-field text-xs"
                          value={profileForm.phone}
                          onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4">
                    <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">
                      Edit Default Delivery Address
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div className="sm:col-span-2">
                        <label className="block text-slate-700 font-semibold mb-1">Street Address</label>
                        <input
                          type="text"
                          className="input-field text-xs"
                          value={profileForm.street}
                          onChange={(e) => setProfileForm({ ...profileForm, street: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">City</label>
                        <input
                          type="text"
                          className="input-field text-xs"
                          value={profileForm.city}
                          onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">State</label>
                        <input
                          type="text"
                          className="input-field text-xs"
                          value={profileForm.state}
                          onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">PIN / Zip Code</label>
                        <input
                          type="text"
                          className="input-field text-xs"
                          value={profileForm.zip}
                          onChange={(e) => setProfileForm({ ...profileForm, zip: e.target.value })}
                        />
                      </div>
                      <div>
                        <label className="block text-slate-700 font-semibold mb-1">Country</label>
                        <input
                          type="text"
                          className="input-field text-xs"
                          value={profileForm.country}
                          onChange={(e) => setProfileForm({ ...profileForm, country: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors shadow-xs disabled:opacity-40"
                    >
                      {savingProfile ? "Saving to MongoDB..." : "Save Changes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* ── Addresses Tab ── */}
          {tab === "addresses" && (
            <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4 max-w-xl animate-fade-in">
              <h2 className="text-lg font-bold text-slate-900">Saved Delivery Address</h2>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-xs space-y-1">
                <p className="font-bold text-slate-900">{user?.name}</p>
                <p className="text-slate-600">{profileForm.street}</p>
                <p className="text-slate-600">{profileForm.city}, {profileForm.state} - {profileForm.zip}</p>
                <p className="text-slate-600">{profileForm.country}</p>
                <p className="text-slate-400 text-[11px] pt-1">Phone: {profileForm.phone}</p>
              </div>
              <button
                onClick={() => {
                  setTab("profile");
                  setIsEditing(true);
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors"
              >
                Edit Address in Profile
              </button>
            </div>
          )}

          {/* ── Orders History Tab ── */}
          {tab === "orders" && (
            <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-5 animate-fade-in">
              <h2 className="text-lg font-bold text-slate-900">My Orders History</h2>
              {orders.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No order records found.
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <div key={order._id} className="p-5 rounded-2xl border border-slate-200 bg-white space-y-4 shadow-xs">
                      <div className="flex justify-between items-center pb-3 border-b border-slate-100 text-xs">
                        <div>
                          <p className="font-bold text-slate-900 text-sm">Order #{String(order._id).slice(-8).toUpperCase()}</p>
                          <p className="text-[11px] text-slate-400 mt-0.5">
                            Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </p>
                        </div>
                        <button
                          onClick={() => setSelectedInvoiceOrder(order)}
                          className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-900 font-bold text-xs"
                        >
                          Tax Invoice
                        </button>
                      </div>

                      <OrderTimeline currentStatus={order.status || "pending"} />

                      <div className="divide-y divide-slate-100">
                        {order.items.map((item, idx) => {
                          const p = item.productId || item.product;
                          return (
                            <div key={idx} className="py-2.5 flex items-center justify-between text-xs text-slate-700">
                              <span className="font-semibold text-slate-900">
                                {p?.name || item.name || "Product"} × {item.quantity}
                              </span>
                              <span className="font-extrabold text-slate-900">
                                ₹{((item.price || 0) * item.quantity).toLocaleString("en-IN")}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      <div className="flex justify-between items-center pt-3 border-t border-slate-100 text-xs">
                        <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Total Amount</span>
                        <span className="text-base font-extrabold text-slate-900">
                          ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ── Wishlist Tab ── */}
          {tab === "wishlist" && (
            <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4 animate-fade-in">
              <h2 className="text-lg font-bold text-slate-900">Saved Wishlist Items</h2>
              {wishlist.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  Your wishlist is currently empty.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {wishlist.map((p) => (
                    <ProductCard key={p._id} product={p} isWishlisted={true} onWishlistToggle={fetchDashboardData} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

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

export default UserDashboard;
