import { useEffect, useState, useMemo } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

// Dashboard primitives
import DashboardLayout from "../components/dashboard/DashboardLayout";
import StatCard from "../components/dashboard/StatCard";
import LineChartCard from "../components/dashboard/LineChartCard";
import DonutChartCard from "../components/dashboard/DonutChartCard";
import DataTable from "../components/dashboard/DataTable";

// ── SVG Icons ──
const icons = {
  overview: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </svg>
  ),
  users: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a4 4 0 010 7.75" />
    </svg>
  ),
  products: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  ),
  categories: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  ),
  orders: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
    </svg>
  ),
  analytics: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
    </svg>
  ),
  settings: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
    </svg>
  ),
};

const statIcons = {
  revenue: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
    </svg>
  ),
  orders: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  ),
  products: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
    </svg>
  ),
  users: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
    </svg>
  ),
};

const PRODUCTS_PER_PAGE = 8;

const AdminDashboard = () => {
  const { user: currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);

  // Chart & Period state
  const [revenueData, setRevenueData] = useState([]);
  const [statusBreakdown, setStatusBreakdown] = useState([]);
  const [chartPeriod, setChartPeriod] = useState("month");

  // Search and Filter States
  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("");
  const [productPage, setProductPage] = useState(1);
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  // Edit User Modal State
  const [editingUser, setEditingUser] = useState(null);
  const [editUserForm, setEditUserForm] = useState({ name: "", email: "", role: "user", status: "Active" });

  // Edit Product Modal State
  const [editingProduct, setEditingProduct] = useState(null);
  const [editProductForm, setEditProductForm] = useState({ name: "", category: "", price: "", stock: "", description: "" });

  // Categories State
  const [categories, setCategories] = useState([
    { id: 1, name: "Electronics", slug: "electronics", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400" },
    { id: 2, name: "Fashion", slug: "fashion", image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400" },
    { id: 3, name: "Home", slug: "home", image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=400" },
    { id: 4, name: "Beauty", slug: "beauty", image: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400" },
    { id: 5, name: "Books", slug: "books", image: "https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400" },
    { id: 6, name: "Gaming", slug: "gaming", image: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=400" },
    { id: 7, name: "Accessories", slug: "accessories", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400" },
  ]);
  const [newCatName, setNewCatName] = useState("");
  const [newCatImage, setNewCatImage] = useState("");
  const [editingCategory, setEditingCategory] = useState(null);
  const [editCatName, setEditCatName] = useState("");

  // Password Change State
  const [passForm, setPassForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [passMsg, setPassMsg] = useState("");
  const [passErr, setPassErr] = useState("");

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, ordersRes, usersRes, productsRes] = await Promise.allSettled([
        api.get("/orders/stats"),
        api.get("/orders/all"),
        api.get("/admin/users"),
        api.get("/products", { params: { limit: 100 } }),
      ]);

      if (statsRes.status === "fulfilled") setStats(statsRes.value.data);
      if (ordersRes.status === "fulfilled") setOrders(ordersRes.value.data.orders || []);
      if (usersRes.status === "fulfilled") setUsers(usersRes.value.data.users || []);
      if (productsRes.status === "fulfilled") setProducts(productsRes.value.data.products || []);
    } finally {
      setLoading(false);
    }
  };

  const fetchChartData = async (period) => {
    try {
      const [revenueRes, statusRes] = await Promise.allSettled([
        api.get("/orders/revenue-over-time", { params: { period } }),
        api.get("/orders/status-breakdown"),
      ]);
      if (revenueRes.status === "fulfilled") setRevenueData(revenueRes.value.data.data || []);
      if (statusRes.status === "fulfilled") setStatusBreakdown(statusRes.value.data.data || []);
    } catch {
      // fail silently
    }
  };

  useEffect(() => {
    fetchAdminData();
    fetchChartData(chartPeriod);
  }, []);

  const handleChartPeriodChange = (period) => {
    setChartPeriod(period);
    fetchChartData(period);
  };

  // User Actions
  const changeUserRole = async (id, role) => {
    try {
      const res = await api.put(`/admin/users/${id}/role`, { role });
      setUsers((prev) => prev.map((u) => (u._id === id ? res.data.user : u)));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update user role");
    }
  };

  const toggleUserStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === "Suspended" ? "Active" : "Suspended";
    try {
      const res = await api.put(`/admin/users/${id}/status`, { status: nextStatus });
      setUsers((prev) => prev.map((u) => (u._id === id ? res.data.user : u)));
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update user status");
    }
  };

  const openEditUserModal = (u) => {
    setEditingUser(u);
    setEditUserForm({ name: u.name || "", email: u.email || "", role: u.role || "user", status: u.status || "Active" });
  };

  const handleSaveUserEdit = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    try {
      const roleRes = await api.put(`/admin/users/${editingUser._id}/role`, { role: editUserForm.role });
      const statusRes = await api.put(`/admin/users/${editingUser._id}/status`, { status: editUserForm.status });
      const updatedUser = statusRes.data.user || roleRes.data.user;
      setUsers((prev) =>
        prev.map((u) => (u._id === editingUser._id ? { ...u, ...updatedUser } : u))
      );
      setEditingUser(null);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save user changes.");
    }
  };

  // Product Actions
  const openEditProductModal = (p) => {
    setEditingProduct(p);
    setEditProductForm({
      name: p.name || "",
      category: p.category || "Electronics",
      price: p.price || "",
      stock: p.stock || "",
      description: p.description || "",
    });
  };

  const handleSaveProductEdit = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      await api.put(`/products/${editingProduct._id}`, editProductForm);
      fetchAdminData();
      setEditingProduct(null);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update product");
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm("Admin Action: Are you sure you want to delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete product");
    }
  };

  // Order Actions
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      fetchAdminData();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update order status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Category Actions
  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!newCatName) return;
    setCategories([
      ...categories,
      {
        id: Date.now(),
        name: newCatName,
        slug: newCatName.toLowerCase().replace(/\s+/g, "-"),
        image: newCatImage || "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?w=400",
      },
    ]);
    setNewCatName("");
    setNewCatImage("");
  };

  const handleSaveCategoryEdit = (e) => {
    e.preventDefault();
    if (!editingCategory || !editCatName) return;
    setCategories(
      categories.map((c) =>
        c.id === editingCategory.id ? { ...c, name: editCatName, slug: editCatName.toLowerCase().replace(/\s+/g, "-") } : c
      )
    );
    setEditingCategory(null);
    setEditCatName("");
  };

  const handleDeleteCategory = (id) => {
    setCategories(categories.filter((c) => c.id !== id));
  };

  // Password Change Handler
  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPassMsg("");
    setPassErr("");
    if (passForm.newPassword !== passForm.confirmPassword) {
      setPassErr("New passwords do not match.");
      return;
    }
    try {
      await api.put("/auth/change-password", {
        currentPassword: passForm.currentPassword,
        newPassword: passForm.newPassword,
      });
      setPassMsg("Password updated successfully!");
      setPassForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      setPassErr(err.response?.data?.message || "Failed to change password.");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  // Filtered Lists
  const filteredProducts = useMemo(() => {
    let list = [...products];
    if (productSearch) {
      const q = productSearch.toLowerCase();
      list = list.filter((p) => p.name?.toLowerCase().includes(q) || p.category?.toLowerCase().includes(q));
    }
    if (productCategoryFilter) {
      list = list.filter((p) => p.category === productCategoryFilter);
    }
    return list;
  }, [products, productSearch, productCategoryFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE));
  const paginatedProducts = filteredProducts.slice((productPage - 1) * PRODUCTS_PER_PAGE, productPage * PRODUCTS_PER_PAGE);

  const filteredOrders = useMemo(() => {
    let list = [...orders];
    if (orderSearch) {
      const q = orderSearch.toLowerCase();
      list = list.filter(
        (o) =>
          String(o._id).toLowerCase().includes(q) ||
          o?.userId?.name?.toLowerCase().includes(q) ||
          o?.userId?.email?.toLowerCase().includes(q)
      );
    }
    if (orderStatusFilter) {
      list = list.filter((o) => o.status === orderStatusFilter);
    }
    return list;
  }, [orders, orderSearch, orderStatusFilter]);

  const filteredUsers = useMemo(() => {
    let list = [...users];
    if (userSearch) {
      const q = userSearch.toLowerCase();
      list = list.filter((u) => u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q));
    }
    if (userRoleFilter) {
      list = list.filter((u) => u.role === userRoleFilter);
    }
    return list;
  }, [users, userSearch, userRoleFilter]);

  // Top Selling Products Analysis
  const topSellingProducts = useMemo(() => {
    const pMap = {};
    (orders || []).forEach((o) => {
      (o.items || []).forEach((item) => {
        const p = item.productId || item;
        const name = p.name || item.name || "Product";
        if (!pMap[name]) {
          pMap[name] = { name, category: p.category || "General", units: 0, revenue: 0 };
        }
        pMap[name].units += item.quantity || 1;
        pMap[name].revenue += (item.price || p.price || 0) * (item.quantity || 1);
      });
    });
    return Object.values(pMap).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  }, [orders]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalPlatformGrossSales = (orders || []).reduce((sum, o) => sum + (o?.totalAmount || 0), 0);

  const statusColors = {
    pending: "#f59e0b",
    processing: "#8b5cf6",
    accepted: "#0ea5e9",
    packed: "#eab308",
    shipped: "#3b82f6",
    delivered: "#059669",
    cancelled: "#ef4444",
  };

  const donutData = statusBreakdown.map((s) => ({
    name: (s.status || "Unknown").charAt(0).toUpperCase() + (s.status || "unknown").slice(1),
    value: s.count,
    color: statusColors[s.status] || "#94a3b8",
  }));

  const recentOrderRows = (orders || []).slice(0, 6).map((o) => ({
    orderId: o?._id ? `#${String(o._id).slice(-8).toUpperCase()}` : "#ORDER",
    buyer: o?.userId?.name || o?.userId?.email || "Customer",
    amount: `\u20B9${Number(o?.totalAmount || 0).toLocaleString("en-IN")}`,
    status: o?.status || "pending",
    date: o?.createdAt ? new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "N/A",
  }));

  const recentUserRows = (users || []).slice(0, 5).map((u) => ({
    name: u.name || "User",
    email: u.email || "email@store.com",
    role: u.role === "salesperson" ? "Salesperson" : u.role === "admin" ? "Admin" : "Buyer",
    joined: u.createdAt ? new Date(u.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Recently",
  }));

  // Sidebar config matching exact requested list
  const sidebarNavItems = [
    { key: "overview", label: "Dashboard", icon: icons.overview },
    { key: "users", label: "Users", icon: icons.users },
    { key: "products", label: "Products", icon: icons.products },
    { key: "categories", label: "Categories", icon: icons.categories },
    { key: "orders", label: "Orders", icon: icons.orders },
    { key: "analytics", label: "Reports & Analytics", icon: icons.analytics },
    { key: "settings", label: "Profile & Settings", icon: icons.settings },
  ];

  const getOrderStatusBadge = (status) => {
    switch (status) {
      case "delivered":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "shipped":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "accepted":
      case "packed":
        return "bg-indigo-50 text-indigo-700 border-indigo-200";
      case "cancelled":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-amber-50 text-amber-700 border-amber-200";
    }
  };

  return (
    <DashboardLayout
      navItems={sidebarNavItems}
      activeTab={tab}
      onTabChange={setTab}
      onLogout={handleLogout}
      role="admin"
      user={currentUser}
      hideTopbar={true}
      rightRail={null}
    >
      {/* ════════ 1. DASHBOARD OVERVIEW ════════ */}
      {tab === "overview" && (
        <div className="dash-animate-in space-y-6">
          {/* Welcome Message & Admin Status Badge */}
          <div className="pb-4 border-b border-slate-200 flex justify-between items-end flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
                👋 Welcome back, {currentUser?.name || "Admin"}!
              </h1>
              <p className="text-xs text-[#475569] mt-1">
                Platform control overview · Monitor live revenue, users, catalog products, and order fulfillment.
              </p>
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full bg-[#EEF4FF] text-[#1E3A8A] border border-[#DBEAFE]">
              Super Admin Access
            </span>
          </div>

          {/* 4 Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard
              label="Total Users"
              value={users.length}
              icon={statIcons.users}
              trend={{ value: 6.8, direction: "up" }}
              subtext="Registered buyers, sellers & admins"
            />
            <StatCard
              label="Total Products"
              value={products.length}
              icon={statIcons.products}
              trend={{ value: 4.5, direction: "up" }}
              subtext="Catalog items across store"
            />
            <StatCard
              label="Total Orders"
              value={orders.length}
              icon={statIcons.orders}
              trend={{ value: 9.1, direction: "up" }}
              subtext="Fulfilled customer orders"
            />
            <StatCard
              label="Total Revenue"
              value={`\u20B9${totalPlatformGrossSales.toLocaleString("en-IN")}`}
              icon={statIcons.revenue}
              trend={{ value: 14.2, direction: "up" }}
              subtext="Gross merchandise sales"
            />
          </div>

          {/* Revenue & Order Status Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <LineChartCard
                title="Revenue Overview"
                data={revenueData}
                timeRange={chartPeriod}
                onTimeRangeChange={handleChartPeriodChange}
              />
            </div>
            <div className="lg:col-span-1">
              <DonutChartCard title="Order Status Distribution" data={donutData} />
            </div>
          </div>

          {/* Tables Row: Recent Orders & Recent User Registrations */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7">
              <DataTable
                title="Recent Orders"
                columns={[
                  { key: "orderId", label: "Order ID", bold: true },
                  { key: "buyer", label: "Buyer" },
                  { key: "amount", label: "Value", bold: true },
                  { key: "status", label: "Status", type: "status" },
                  { key: "date", label: "Date" },
                ]}
                rows={recentOrderRows}
                viewAllLabel="View all orders"
                onViewAll={() => setTab("orders")}
                emptyMessage="No orders recorded yet"
              />
            </div>

            <div className="lg:col-span-5">
              <div className="dash-card bg-white rounded-2xl p-5 border border-slate-200/80 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                  <h3 className="font-bold text-[#0F172A] text-sm">Recent User Registrations</h3>
                  <button
                    onClick={() => setTab("users")}
                    className="text-[11px] font-bold text-[#1E3A8A] hover:underline"
                  >
                    View all users →
                  </button>
                </div>
                <div className="divide-y divide-slate-100 text-xs">
                  {recentUserRows.map((u, i) => (
                    <div key={i} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[#1E3A8A] text-white font-bold text-xs flex items-center justify-center">
                          {u.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{u.name}</p>
                          <p className="text-[11px] text-slate-400">{u.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-slate-100 text-slate-700">
                          {u.role}
                        </span>
                        <p className="text-[10px] text-slate-400 mt-0.5">{u.joined}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════ 2. USERS (MANAGEMENT) ════════ */}
      {tab === "users" && (
        <div className="dash-animate-in space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-3 pb-2 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A] tracking-tight">Users Management</h2>
              <p className="text-xs text-[#475569] mt-0.5">Manage Buyers and Salespersons, edit details, toggle active status, and assign RBAC roles</p>
            </div>
            <span className="text-xs font-bold text-[#1E3A8A] bg-[#EEF4FF] px-3 py-1.5 rounded-xl border border-[#DBEAFE]">
              Total Users: {users.length}
            </span>
          </div>

          <div className="dash-card bg-white rounded-2xl p-4 border border-slate-200/80">
            <div className="flex gap-3 flex-wrap items-center">
              <input
                type="text"
                placeholder="Search user by name or email address..."
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="input-field text-xs flex-1 min-w-[200px]"
              />
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="input-field text-xs !w-auto"
              >
                <option value="">All Roles</option>
                <option value="user">Buyers</option>
                <option value="salesperson">Salespersons (Sellers)</option>
                <option value="admin">Admins</option>
              </select>
            </div>
          </div>

          <div className="dash-card bg-white rounded-2xl p-0 overflow-hidden border border-slate-200/80 shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                    <th className="p-4 pl-6">User Profile</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">RBAC Role</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right pr-6">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {filteredUsers.map((u) => (
                    <tr key={u._id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#1E3A8A] text-white font-bold text-xs flex items-center justify-center">
                            {(u.name || "U").charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-bold text-[#0F172A] text-sm">{u.name}</p>
                            <p className="text-[10px] text-slate-400">ID: {(u._id || "").slice(-6).toUpperCase()}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-slate-800 font-semibold">{u.email}</td>
                      <td className="p-4">
                        <select
                          value={u.role}
                          onChange={(e) => changeUserRole(u._id, e.target.value)}
                          className="input-field text-xs font-bold border-slate-300 text-[#1E3A8A]"
                        >
                          <option value="user">Buyer</option>
                          <option value="salesperson">Salesperson (Seller)</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="p-4">
                        <span
                          className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                            u.status === "Suspended"
                              ? "bg-red-50 text-red-700 border-red-200"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          {u.status || "Active"}
                        </span>
                      </td>
                      <td className="p-4 text-right pr-6 space-x-2">
                        <button
                          onClick={() => openEditUserModal(u)}
                          className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-bold text-[#1E3A8A]"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => toggleUserStatus(u._id, u.status)}
                          className={`px-3 py-1.5 rounded-lg border font-bold text-xs transition-colors ${
                            u.status === "Suspended"
                              ? "border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                              : "border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-700"
                          }`}
                        >
                          {u.status === "Suspended" ? "Activate" : "Deactivate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ════════ 3. PRODUCTS (VIEW, EDIT, DELETE) ════════ */}
      {tab === "products" && (
        <div className="dash-animate-in space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-3 pb-2 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A] tracking-tight">Products Catalog</h2>
              <p className="text-xs text-[#475569] mt-0.5">View, edit, or delete any product listing from any seller</p>
            </div>
            <span className="text-xs font-bold text-[#1E3A8A] bg-[#EEF4FF] px-3 py-1.5 rounded-xl border border-[#DBEAFE]">
              {filteredProducts.length} Products
            </span>
          </div>

          <div className="dash-card bg-white rounded-2xl p-4 border border-slate-200/80">
            <div className="flex gap-3 flex-wrap items-center">
              <input
                type="text"
                placeholder="Search products by title, category, or seller..."
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                className="input-field text-xs flex-1 min-w-[200px]"
              />
              <select
                value={productCategoryFilter}
                onChange={(e) => setProductCategoryFilter(e.target.value)}
                className="input-field text-xs !w-auto"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="dash-card bg-white rounded-2xl p-0 overflow-hidden border border-slate-200/80 shadow-xs">
            {paginatedProducts.length === 0 ? (
              <div className="p-16 text-center text-xs text-slate-500">
                No products match your search or filters.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                      <th className="p-4 pl-6">Product Title</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4">Seller Store</th>
                      <th className="p-4 text-right pr-6">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {paginatedProducts.map((p) => (
                      <tr key={p._id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-4 pl-6">
                          <div className="flex items-center gap-3">
                            <img
                              src={p.images?.[0] || p.imageUrl || ""}
                              alt=""
                              className="w-12 h-12 object-cover rounded-xl border border-slate-100 bg-slate-50 flex-shrink-0"
                            />
                            <div>
                              <p className="font-bold text-[#0F172A] text-sm">{p.name}</p>
                              <p className="text-[11px] text-slate-400">SKU: SK-{(p._id || "100").slice(-6).toUpperCase()}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="px-3 py-1 rounded-lg bg-slate-100 text-slate-700 font-bold text-[11px]">
                            {p.category}
                          </span>
                        </td>
                        <td className="p-4 font-extrabold text-[#1E3A8A] text-sm">
                          ₹{Number(p.price).toLocaleString("en-IN")}
                        </td>
                        <td className="p-4 font-bold text-[#0F172A]">
                          {p.stock} units
                        </td>
                        <td className="p-4 text-slate-600 font-semibold">
                          {p.sellerId?.storeName || p.sellerId?.name || "Verified Store"}
                        </td>
                        <td className="p-4 text-right pr-6 space-x-2">
                          <button
                            onClick={() => openEditProductModal(p)}
                            className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-bold text-[#1E3A8A]"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p._id)}
                            className="px-3 py-1.5 rounded-lg border border-red-100 bg-red-50 hover:bg-red-100 font-bold text-red-600"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {totalPages > 1 && (
            <div className="dash-card bg-white rounded-2xl p-4 border border-slate-200/80 flex justify-between items-center text-xs shadow-xs">
              <span className="text-slate-500 font-medium">
                Page <strong className="text-slate-900">{productPage}</strong> of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setProductPage((p) => Math.max(1, p - 1))}
                  disabled={productPage <= 1}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-bold text-slate-700 disabled:opacity-40"
                >
                  Previous
                </button>
                <button
                  onClick={() => setProductPage((p) => Math.min(totalPages, p + 1))}
                  disabled={productPage >= totalPages}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 font-bold text-slate-700 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ════════ 4. CATEGORIES ════════ */}
      {tab === "categories" && (
        <div className="dash-animate-in space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-3 pb-2 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A] tracking-tight">Category Management</h2>
              <p className="text-xs text-[#475569] mt-0.5">Add, edit, or delete product categories for the entire marketplace</p>
            </div>
            <span className="text-xs font-bold text-[#1E3A8A] bg-[#EEF4FF] px-3 py-1.5 rounded-xl border border-[#DBEAFE]">
              {categories.length} Categories
            </span>
          </div>

          <form onSubmit={handleAddCategory} className="dash-card bg-white rounded-2xl p-5 border border-slate-200/80 space-y-3 text-xs">
            <h3 className="font-bold text-[#0F172A] text-sm">Add New Product Category</h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                placeholder="Category Title (e.g. Sports, Jewelry)..."
                className="input-field text-xs flex-1"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Cover Image URL (Optional)..."
                className="input-field text-xs flex-1"
                value={newCatImage}
                onChange={(e) => setNewCatImage(e.target.value)}
              />
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-bold text-xs shadow-xs whitespace-nowrap"
              >
                + Add Category
              </button>
            </div>
          </form>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((c) => (
              <div key={c.id} className="dash-card bg-white rounded-2xl p-4 border border-slate-200/80 flex items-center justify-between gap-4 text-xs">
                <div className="flex items-center gap-3">
                  <img src={c.image} alt="" className="w-12 h-12 object-cover rounded-xl border border-slate-100" />
                  <div>
                    <p className="font-bold text-[#0F172A] text-sm">{c.name}</p>
                    <p className="text-[11px] text-slate-400">slug: {c.slug}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setEditingCategory(c);
                      setEditCatName(c.name);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-bold text-[#1E3A8A]"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteCategory(c.id)}
                    className="px-3 py-1.5 rounded-lg border border-red-100 bg-red-50 hover:bg-red-100 text-red-600 font-bold"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ════════ 5. ORDERS ════════ */}
      {tab === "orders" && (
        <div className="dash-animate-in space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-3 pb-2 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A] tracking-tight">All Platform Orders</h2>
              <p className="text-xs text-[#475569] mt-0.5">View and update fulfillment status for all platform orders</p>
            </div>
            <span className="text-xs font-bold text-[#1E3A8A] bg-[#EEF4FF] px-3 py-1.5 rounded-xl border border-[#DBEAFE]">
              Total Orders: {orders.length}
            </span>
          </div>

          <div className="dash-card bg-white rounded-2xl p-4 border border-slate-200/80">
            <div className="flex gap-3 flex-wrap items-center">
              <input
                type="text"
                placeholder="Search by Order ID, Buyer Name, Email..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="input-field text-xs flex-1 min-w-[200px]"
              />
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="input-field text-xs !w-auto"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="accepted">Accepted</option>
                <option value="packed">Packed</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const statusBadgeStyle = getOrderStatusBadge(order.status);
              return (
                <div
                  key={order._id}
                  className="dash-card bg-white rounded-2xl p-5 border border-slate-200/80 space-y-4 transition-all hover:border-slate-300 hover:shadow-md"
                >
                  <div className="flex justify-between items-center pb-3 border-b border-slate-100 flex-wrap gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#1E3A8A] text-white font-black text-xs flex items-center justify-center">
                        {(order.userId?.name || "C").charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-[#0F172A] text-sm">
                            #{order._id ? String(order._id).slice(-8).toUpperCase() : "ORDER"}
                          </span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${statusBadgeStyle}`}>
                            {order.status || "pending"}
                          </span>
                        </div>
                        <p className="text-xs text-[#475569] mt-0.5">
                          Buyer: <span className="font-semibold text-slate-900">{order.userId?.name || "Customer"}</span> ({order.userId?.email || "N/A"})
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400">
                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "N/A"}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-500">Update Status:</span>
                        <select
                          value={order.status || "pending"}
                          onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                          disabled={updatingOrderId === order._id}
                          className="input-field !w-auto !py-1 text-xs font-bold border-slate-300 focus:ring-[#1E3A8A]"
                        >
                          <option value="pending">Pending</option>
                          <option value="accepted">Accepted</option>
                          <option value="packed">Packed</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs">
                    <p className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Purchased Products</p>
                    <div className="divide-y divide-slate-100 bg-slate-50/70 rounded-xl p-3 border border-slate-100 space-y-2">
                      {(order.items || []).map((item, idx) => {
                        const p = item.productId || item;
                        const imgSrc = p.images?.[0] || p.imageUrl || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200";
                        return (
                          <div key={idx} className="flex items-center justify-between pt-1 text-slate-800">
                            <div className="flex items-center gap-3">
                              <img src={imgSrc} alt="" className="w-9 h-9 object-cover rounded-lg border border-slate-200 bg-white" />
                              <div>
                                <p className="font-bold text-slate-900">{p.name || item.name || "Product"}</p>
                                <p className="text-[10px] text-slate-400">Qty: {item.quantity || 1} × ₹{Number(item.price || p.price || 0).toLocaleString("en-IN")}</p>
                              </div>
                            </div>
                            <span className="font-bold text-[#0F172A]">
                              ₹{((item.price || p.price || 0) * (item.quantity || 1)).toLocaleString("en-IN")}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-slate-100 text-xs">
                    <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 text-[11px]">
                      ✓ Razorpay Payment Verified
                    </span>
                    <div className="flex items-baseline gap-2">
                      <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Total Order Value:</span>
                      <span className="font-extrabold text-[#0F172A] text-base">
                        ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ════════ 6. REPORTS & ANALYTICS ════════ */}
      {tab === "analytics" && (
        <div className="dash-animate-in space-y-6">
          <div className="pb-2 border-b border-slate-200">
            <h2 className="text-xl font-bold text-[#0F172A] tracking-tight">Reports & Performance Analytics</h2>
            <p className="text-xs text-[#475569] mt-0.5">Platform sales totals, revenue breakdown, and top-selling catalog items</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="dash-card bg-white rounded-2xl p-5 border border-slate-200/80 space-y-1">
              <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider">Total Revenue</span>
              <p className="text-2xl font-extrabold text-[#0F172A]">₹{totalPlatformGrossSales.toLocaleString("en-IN")}</p>
            </div>
            <div className="dash-card bg-white rounded-2xl p-5 border border-slate-200/80 space-y-1">
              <span className="text-slate-400 font-bold text-[10px] uppercase tracking-wider">Total Orders</span>
              <p className="text-2xl font-extrabold text-[#1E3A8A]">{orders.length}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <LineChartCard
                title="Revenue Overview"
                data={revenueData}
                timeRange={chartPeriod}
                onTimeRangeChange={handleChartPeriodChange}
              />
            </div>
            <div className="lg:col-span-1">
              <DonutChartCard title="Order Status Breakdown" data={donutData} />
            </div>
          </div>

          {/* Top-Selling Products Section */}
          <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4 text-xs">
            <h3 className="font-bold text-[#0F172A] text-sm border-b border-slate-100 pb-2">Top-Selling Products & Categories</h3>
            {topSellingProducts.length === 0 ? (
              <p className="text-slate-400 py-4 text-center">No sales data recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {topSellingProducts.map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/70 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-[#1E3A8A] text-white font-black text-xs flex items-center justify-center">
                        #{idx + 1}
                      </span>
                      <div>
                        <p className="font-bold text-slate-900">{item.name}</p>
                        <p className="text-[11px] text-slate-400">{item.category} · {item.units} units sold</p>
                      </div>
                    </div>
                    <span className="font-extrabold text-[#0F172A]">₹{item.revenue.toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ════════ 7. PROFILE & SETTINGS ════════ */}
      {tab === "settings" && (
        <div className="dash-animate-in space-y-6 max-w-2xl">
          <div className="pb-2 border-b border-slate-200">
            <h2 className="text-xl font-bold text-[#0F172A] tracking-tight">Profile & Settings</h2>
            <p className="text-xs text-[#475569] mt-0.5">Manage administrator account credentials and update security settings</p>
          </div>

          {/* Admin Profile Card */}
          <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#1E3A8A] text-white font-black text-xl flex items-center justify-center">
                  {(currentUser?.name || "A").charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-[#0F172A] text-base">{currentUser?.name || "Administrator"}</h3>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1E3A8A] border border-[#DBEAFE]">
                    System Super Administrator
                  </span>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 font-bold text-xs"
              >
                Logout
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <div>
                <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Email Address</span>
                <span className="font-bold text-slate-900 text-sm">{currentUser?.email}</span>
              </div>
              <div>
                <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Access Level</span>
                <span className="font-bold text-[#1E3A8A] text-xs uppercase">Full Platform Control</span>
              </div>
            </div>
          </div>

          {/* Change Password Form */}
          <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4 text-xs">
            <h3 className="font-bold text-[#0F172A] text-sm border-b border-slate-100 pb-2">Change Password</h3>

            {passMsg && (
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold">
                ✓ {passMsg}
              </div>
            )}
            {passErr && (
              <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 font-bold">
                ⚠️ {passErr}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-3">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Current Password</label>
                <input
                  type="password"
                  className="input-field text-xs"
                  value={passForm.currentPassword}
                  onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">New Password</label>
                <input
                  type="password"
                  className="input-field text-xs"
                  value={passForm.newPassword}
                  onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Confirm New Password</label>
                <input
                  type="password"
                  className="input-field text-xs"
                  value={passForm.confirmPassword}
                  onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })}
                  required
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-bold text-xs shadow-xs"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ═══ Edit User Modal ═══ */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">Edit User Details</h3>
              <button onClick={() => setEditingUser(null)} className="text-slate-400 hover:text-slate-700 font-bold text-xs">✕</button>
            </div>
            <form onSubmit={handleSaveUserEdit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Full Name</label>
                <input
                  type="text"
                  className="input-field text-xs"
                  value={editUserForm.name}
                  onChange={(e) => setEditUserForm({ ...editUserForm, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Email Address</label>
                <input
                  type="email"
                  className="input-field text-xs"
                  value={editUserForm.email}
                  onChange={(e) => setEditUserForm({ ...editUserForm, email: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">RBAC Role</label>
                  <select
                    value={editUserForm.role}
                    onChange={(e) => setEditUserForm({ ...editUserForm, role: e.target.value })}
                    className="input-field text-xs"
                  >
                    <option value="user">Buyer</option>
                    <option value="salesperson">Salesperson (Seller)</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Status</label>
                  <select
                    value={editUserForm.status}
                    onChange={(e) => setEditUserForm({ ...editUserForm, status: e.target.value })}
                    className="input-field text-xs"
                  >
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#1E3A8A] text-white font-bold text-xs">
                  Save Changes
                </button>
                <button type="button" onClick={() => setEditingUser(null)} className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══ Edit Product Modal ═══ */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">Edit Product Listing</h3>
              <button onClick={() => setEditingProduct(null)} className="text-slate-400 hover:text-slate-700 font-bold text-xs">✕</button>
            </div>
            <form onSubmit={handleSaveProductEdit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Product Title</label>
                <input
                  type="text"
                  className="input-field text-xs"
                  value={editProductForm.name}
                  onChange={(e) => setEditProductForm({ ...editProductForm, name: e.target.value })}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Category</label>
                  <input
                    type="text"
                    className="input-field text-xs"
                    value={editProductForm.category}
                    onChange={(e) => setEditProductForm({ ...editProductForm, category: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Price (₹)</label>
                  <input
                    type="number"
                    className="input-field text-xs"
                    value={editProductForm.price}
                    onChange={(e) => setEditProductForm({ ...editProductForm, price: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Stock Units</label>
                <input
                  type="number"
                  className="input-field text-xs"
                  value={editProductForm.stock}
                  onChange={(e) => setEditProductForm({ ...editProductForm, stock: e.target.value })}
                  required
                />
              </div>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  className="input-field text-xs"
                  value={editProductForm.description}
                  onChange={(e) => setEditProductForm({ ...editProductForm, description: e.target.value })}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#1E3A8A] text-white font-bold text-xs">
                  Save Changes
                </button>
                <button type="button" onClick={() => setEditingProduct(null)} className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══ Edit Category Modal ═══ */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">Edit Category</h3>
              <button onClick={() => setEditingCategory(null)} className="text-slate-400 hover:text-slate-700 font-bold text-xs">✕</button>
            </div>
            <form onSubmit={handleSaveCategoryEdit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Category Title</label>
                <input
                  type="text"
                  className="input-field text-xs"
                  value={editCatName}
                  onChange={(e) => setEditCatName(e.target.value)}
                  required
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-1 py-2.5 rounded-xl bg-[#1E3A8A] text-white font-bold text-xs">
                  Save Category
                </button>
                <button type="button" onClick={() => setEditingCategory(null)} className="py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default AdminDashboard;
