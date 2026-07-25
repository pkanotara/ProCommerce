import { useEffect, useState, useMemo, useRef } from "react";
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
  products: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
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
  customers: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="M16 3.13a4 4 0 010 7.75" />
    </svg>
  ),
  profileSettings: (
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
  lowStock: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" />
      <line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
};

const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "Electronics",
  stock: "",
};

const CATEGORIES_LIST = [
  "Electronics",
  "Fashion",
  "Home",
  "Beauty",
  "Books",
  "Gaming",
  "Accessories",
];

const PRODUCTS_PER_PAGE = 8;

const SalesDashboard = () => {
  const { user, logout, updateProfile } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");

  // Product State
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [productError, setProductError] = useState("");
  const [submittingProduct, setSubmittingProduct] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);

  // Custom Category State
  const [customCategory, setCustomCategory] = useState("");
  const [isAddingNewCategory, setIsAddingNewCategory] = useState(false);

  const fileInputRef = useRef(null);

  // Product filters/search/sort/view mode
  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("");
  const [productPage, setProductPage] = useState(1);

  // Orders State
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("");

  // Customers Search State
  const [customerSearch, setCustomerSearch] = useState("");

  // Chart data
  const [revenueData, setRevenueData] = useState([]);
  const [statusBreakdown, setStatusBreakdown] = useState([]);
  const [chartPeriod, setChartPeriod] = useState("month");

  // Profile State
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [profileError, setProfileError] = useState("");

  const [profileForm, setProfileForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    storeName: user?.storeName || `${user?.name || "Seller"}'s Store`,
    storeDesc: user?.storeDesc || "Official independent verified seller store.",
    storeBanner: user?.storeBanner || "",
    phone: user?.phone || "+91 98765 43210",
    supportEmail: user?.supportEmail || user?.email || "support@store.com",
    businessAddress: user?.businessAddress || "123 Commerce Way, Tech Park, Bengaluru, India",
  });

  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        email: user.email || "",
        storeName: user.storeName || `${user.name || "Seller"}'s Store`,
        storeDesc: user.storeDesc || "Official independent verified seller store.",
        storeBanner: user.storeBanner || "",
        phone: user.phone || "+91 98765 43210",
        supportEmail: user.supportEmail || user.email || "support@store.com",
        businessAddress: user.businessAddress || "123 Commerce Way, Tech Park, Bengaluru, India",
      });
    }
  }, [user]);

  const fetchSalespersonData = async () => {
    setLoading(true);
    try {
      const [productsRes, ordersRes] = await Promise.allSettled([
        api.get("/products", { params: { limit: 100 } }),
        api.get("/orders/seller"),
      ]);

      if (productsRes.status === "fulfilled") {
        const allProducts = productsRes.value.data.products || [];
        const myProducts =
          user?.role === "admin"
            ? allProducts
            : allProducts.filter(
                (p) =>
                  p.sellerId?._id === user?._id || p.sellerId === user?._id
              );
        setProducts(myProducts);
      }

      if (ordersRes.status === "fulfilled") {
        setOrders(ordersRes.value.data.orders || []);
      }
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
      if (revenueRes.status === "fulfilled") {
        setRevenueData(revenueRes.value.data.data || []);
      }
      if (statusRes.status === "fulfilled") {
        setStatusBreakdown(statusRes.value.data.data || []);
      }
    } catch {
      // fail silently
    }
  };

  useEffect(() => {
    fetchSalespersonData();
    fetchChartData(chartPeriod);
  }, []);

  const handleChartPeriodChange = (period) => {
    setChartPeriod(period);
    fetchChartData(period);
  };

  // Product form handlers
  const handleFormChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileSelect = (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file (JPG, PNG, WEBP).");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview(null);
    setEditingId(null);
    setProductError("");
    setCustomCategory("");
    setIsAddingNewCategory(false);
  };

  const openAddProductModal = () => {
    resetForm();
    setShowProductModal(true);
  };

  const openEditProductModal = (product) => {
    setEditingId(product._id);
    const cat = product.category || "Electronics";
    const isStandard = CATEGORIES_LIST.includes(cat);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      category: cat,
      stock: product.stock,
    });
    if (!isStandard) {
      setIsAddingNewCategory(true);
      setCustomCategory(cat);
    } else {
      setIsAddingNewCategory(false);
      setCustomCategory("");
    }
    setImagePreview(product.images?.[0] || product.imageUrl || null);
    setImageFile(null);
    setShowProductModal(true);
  };

  const closeProductModal = () => {
    resetForm();
    setShowProductModal(false);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setProductError("");
    setSubmittingProduct(true);

    const fd = new FormData();
    Object.entries(form).forEach(([key, value]) => fd.append(key, value));
    if (imageFile) fd.append("image", imageFile);

    try {
      if (editingId) {
        await api.put(`/products/${editingId}`, fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        if (!imageFile) {
          setProductError("Please upload a product cover image");
          setSubmittingProduct(false);
          return;
        }
        await api.post("/products", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      closeProductModal();
      fetchSalespersonData();
      fetchChartData(chartPeriod);
    } catch (err) {
      setProductError(err.response?.data?.message || "Failed to save product");
    } finally {
      setSubmittingProduct(false);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      fetchSalespersonData();
      fetchChartData(chartPeriod);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete product");
    }
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      fetchSalespersonData();
      fetchChartData(chartPeriod);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update order status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError("");
    setSavingProfile(true);
    try {
      await updateProfile(profileForm);
      setIsEditingProfile(false);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    } catch (err) {
      setProfileError(err.response?.data?.message || "Failed to save profile changes");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCancelProfileEdit = () => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        email: user.email || "",
        storeName: user.storeName || `${user.name || "Seller"}'s Store`,
        storeDesc: user.storeDesc || "Official independent verified seller store.",
        storeBanner: user.storeBanner || "",
        phone: user.phone || "+91 98765 43210",
        supportEmail: user.supportEmail || user.email || "support@store.com",
        businessAddress: user.businessAddress || "123 Commerce Way, Tech Park, Bengaluru, India",
      });
    }
    setProfileError("");
    setIsEditingProfile(false);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleTabChange = (key) => {
    setTab(key);
  };

  // Product Filtering
  const filteredAndSortedProducts = useMemo(() => {
    let result = Array.isArray(products) ? [...products] : [];
    if (productSearch) {
      const q = productSearch.toLowerCase();
      result = result.filter(
        (p) =>
          p?.name?.toLowerCase().includes(q) ||
          p?.category?.toLowerCase().includes(q) ||
          p?.description?.toLowerCase().includes(q)
      );
    }
    if (productCategoryFilter) {
      result = result.filter((p) => p?.category === productCategoryFilter);
    }
    return result;
  }, [products, productSearch, productCategoryFilter]);

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    let result = Array.isArray(orders) ? [...orders] : [];
    if (orderSearch) {
      const q = orderSearch.toLowerCase();
      result = result.filter(
        (o) =>
          String(o._id).toLowerCase().includes(q) ||
          o?.userId?.name?.toLowerCase().includes(q) ||
          o?.userId?.email?.toLowerCase().includes(q) ||
          o?.items?.some((i) => (i.productId?.name || i.name || "").toLowerCase().includes(q))
      );
    }
    if (orderStatusFilter) {
      result = result.filter((o) => o.status === orderStatusFilter);
    }
    return result;
  }, [orders, orderSearch, orderStatusFilter]);

  // Aggregated Customers List
  const customerList = useMemo(() => {
    const customerMap = {};
    (orders || []).forEach((o) => {
      const u = o.userId;
      if (!u) return;
      const key = u._id || u.email || u.name;
      if (!customerMap[key]) {
        customerMap[key] = {
          id: key,
          name: u.name || "Verified Customer",
          email: u.email || "customer@store.com",
          totalOrders: 0,
          totalSpent: 0,
          lastOrderDate: o.createdAt,
        };
      }
      customerMap[key].totalOrders += 1;
      customerMap[key].totalSpent += Number(o.mySubtotal || 0);
      if (new Date(o.createdAt) > new Date(customerMap[key].lastOrderDate)) {
        customerMap[key].lastOrderDate = o.createdAt;
      }
    });
    let list = Object.values(customerMap);
    if (customerSearch) {
      const q = customerSearch.toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
    }
    return list;
  }, [orders, customerSearch]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const totalSellerRevenue = (orders || []).reduce((sum, o) => sum + (o?.mySubtotal || 0), 0);
  const lowStockProducts = (products || []).filter((p) => p && Number(p.stock || 0) <= 5 && Number(p.stock || 0) > 0);
  const outOfStockProducts = (products || []).filter((p) => p && Number(p.stock || 0) === 0);

  const uniqueCategories = CATEGORIES_LIST;
  const totalPages = Math.max(1, Math.ceil(filteredAndSortedProducts.length / PRODUCTS_PER_PAGE));
  const paginatedProducts = filteredAndSortedProducts.slice(
    (productPage - 1) * PRODUCTS_PER_PAGE,
    productPage * PRODUCTS_PER_PAGE
  );

  const statusColors = {
    pending: "#f59e0b",
    processing: "#8b5cf6",
    accepted: "#0ea5e9",
    packed: "#eab308",
    shipped: "#3b82f6",
    delivered: "#059669",
    cancelled: "#ef4444",
  };

  const donutData = (statusBreakdown || []).map((s) => ({
    name: (s?.status || "Unknown").charAt(0).toUpperCase() + (s?.status || "unknown").slice(1),
    value: s?.count || 0,
    color: statusColors[s?.status] || "#94a3b8",
  }));

  const recentOrderRows = (orders || []).slice(0, 8).map((o) => ({
    orderId: o?._id ? `#${String(o._id).slice(-8).toUpperCase()}` : "#ORDER",
    buyer: o?.userId?.name || o?.userId?.email || "Customer",
    product: o?.items?.[0]?.productId?.name || o?.items?.[0]?.name || "Product",
    status: o?.status || "pending",
    date: o?.createdAt ? new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "N/A",
  }));

  const sidebarNavItems = [
    { key: "overview", label: "Dashboard", icon: icons.overview },
    { key: "products", label: "Products", icon: icons.products },
    { key: "orders", label: "Orders", icon: icons.orders },
    { key: "customers", label: "Customers", icon: icons.customers },
    { key: "profile-settings", label: "Profile & Settings", icon: icons.profileSettings },
  ];

  const getStockStatus = (stock) => {
    const num = Number(stock || 0);
    if (num === 0) return { label: "Out of Stock", className: "bg-red-50 text-red-700 border-red-200" };
    if (num <= 5) return { label: `Low Stock (${num})`, className: "bg-amber-50 text-amber-700 border-amber-200" };
    return { label: "In Stock", className: "bg-emerald-50 text-emerald-700 border-emerald-200" };
  };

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
      onTabChange={handleTabChange}
      onLogout={handleLogout}
      role="salesperson"
      user={user}
      hideTopbar={true}
      rightRail={null}
    >
      {/* ═══ Tab: Overview ═══ */}
      {tab === "overview" && (
        <div className="dash-animate-in space-y-6">
          <div className="pb-4 border-b border-slate-200 flex justify-between items-end flex-wrap gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">
                👋 Welcome back, {user?.name || "Seller"}
              </h1>
              <p className="text-xs text-[#475569] mt-1">
                <span className="font-semibold text-slate-900">{user?.storeName || `${user?.name || "Seller"}'s Store`}</span> · Manage your business efficiently.
              </p>
            </div>
            <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#EEF4FF] text-[#1E3A8A] border border-[#DBEAFE]">
              Active Verified Seller
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard
              label="Revenue"
              value={`\u20B9${totalSellerRevenue.toLocaleString("en-IN")}`}
              icon={statIcons.revenue}
              trend={{ value: 12.0, direction: "up" }}
              subtext="Total store gross earnings"
            />
            <StatCard
              label="Total Orders"
              value={orders.length}
              icon={statIcons.orders}
              trend={{ value: 5.7, direction: "up" }}
              subtext="Fulfillment orders recorded"
            />
            <StatCard
              label="Total Products"
              value={products.length}
              icon={statIcons.products}
              trend={{ value: 2.0, direction: "up" }}
              subtext="Active inventory items"
            />
            <StatCard
              label="Low Stock"
              value={lowStockProducts.length + outOfStockProducts.length}
              icon={statIcons.lowStock}
              subtext={lowStockProducts.length > 0 ? "Requires restock attention" : "Optimal inventory levels"}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <LineChartCard
                title="Revenue Over Time"
                data={revenueData}
                timeRange={chartPeriod}
                onTimeRangeChange={handleChartPeriodChange}
              />
            </div>
            <div className="lg:col-span-1">
              <DonutChartCard title="Order Status Breakdown" data={donutData} />
            </div>
          </div>

          <DataTable
            title="Recent Orders (Mine)"
            columns={[
              { key: "orderId", label: "Order ID", bold: true },
              { key: "buyer", label: "Buyer" },
              { key: "product", label: "Product" },
              { key: "status", label: "Status", type: "status" },
              { key: "date", label: "Date" },
            ]}
            rows={recentOrderRows}
            viewAllLabel="View all orders"
            onViewAll={() => setTab("orders")}
            emptyMessage="No orders received for your items yet"
          />
        </div>
      )}

      {/* ═══ Tab: Products (Simplified & Clean Redesign) ═══ */}
      {tab === "products" && (
        <div className="dash-animate-in space-y-6">
          {/* Header & Redesigned Add Product CTA Button */}
          <div className="flex justify-between items-center flex-wrap gap-4 pb-2 border-b border-slate-200">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0F172A] tracking-tight">Products</h2>
              <p className="text-xs text-[#475569] mt-0.5">
                {filteredAndSortedProducts.length} product{filteredAndSortedProducts.length !== 1 ? "s" : ""} in catalog
              </p>
            </div>
            <button
              onClick={openAddProductModal}
              className="px-6 py-3 rounded-2xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-bold text-xs shadow-[0_12px_24px_rgba(30,58,138,0.18)] transition-all flex items-center gap-2"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add New Product
            </button>
          </div>

          {/* Clean Controls Toolbar: Only Search Bar & Category Filter */}
          <div className="dash-card bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs">
            <div className="flex gap-3 flex-wrap items-center">
              {/* Search Bar */}
              <div className="relative flex-1 min-w-[240px]">
                <svg
                  width="15" height="15" viewBox="0 0 24 24" fill="none"
                  stroke="var(--muted-light)" strokeWidth="2" strokeLinecap="round"
                  className="absolute left-3 top-1/2 -translate-y-1/2"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="M21 21l-4.35-4.35" />
                </svg>
                <input
                  type="text"
                  placeholder="Search products by name, category, or description..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  className="input-field text-xs pl-9 w-full"
                />
              </div>

              {/* Category Filter */}
              <select
                value={productCategoryFilter}
                onChange={(e) => setProductCategoryFilter(e.target.value)}
                className="input-field text-xs !w-auto min-w-[150px]"
              >
                <option value="">All Categories</option>
                {uniqueCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Redesigned Product List Table */}
          <div className="dash-card bg-white rounded-2xl p-0 overflow-hidden border border-slate-200/80 shadow-xs">
            {paginatedProducts.length === 0 ? (
              <div className="p-16 text-center text-xs text-slate-500 space-y-2">
                <p className="font-bold text-slate-900 text-sm">No products found</p>
                <p className="text-slate-400">Try clearing your search query or selecting a different category.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                      <th className="p-4 pl-6">Product</th>
                      <th className="p-4">Category</th>
                      <th className="p-4">Price</th>
                      <th className="p-4">Stock</th>
                      <th className="p-4 text-right pr-6">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {paginatedProducts.map((p) => {
                      return (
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
                          <td className="p-4 text-right pr-6">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => openEditProductModal(p)}
                                className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 font-bold text-[#1E3A8A] transition-colors"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p._id)}
                                className="px-3 py-1.5 rounded-lg border border-red-100 bg-red-50 hover:bg-red-100 font-bold text-red-600 transition-colors"
                              >
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Pagination Footer */}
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

      {/* ═══ Tab: Orders (Redesigned High-End SaaS View) ═══ */}
      {tab === "orders" && (
        <div className="dash-animate-in space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-3 pb-2 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A] tracking-tight">Fulfillment Orders</h2>
              <p className="text-xs text-[#475569] mt-0.5">Manage customer orders, update shipping statuses, and track fulfillment</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#1E3A8A] bg-[#EEF4FF] px-3 py-1.5 rounded-xl border border-[#DBEAFE]">
                Total Orders: {orders.length}
              </span>
            </div>
          </div>

          <div className="dash-card bg-white rounded-2xl p-4 border border-slate-200/80">
            <div className="flex gap-3 flex-wrap items-center">
              <input
                type="text"
                placeholder="Search by Order ID, Buyer Name, Product..."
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

          {filteredOrders.length === 0 ? (
            <div className="dash-card bg-white rounded-2xl p-16 text-center text-xs text-slate-500 border border-slate-200/80 space-y-3">
              <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center text-xl font-bold">
                📦
              </div>
              <p className="font-bold text-slate-900 text-sm">No fulfillment orders found</p>
              <p className="text-slate-500">Orders placed by customers for your products will appear here.</p>
            </div>
          ) : (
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
                            onChange={(e) => handleUpdateStatus(order._id, e.target.value)}
                            disabled={updatingOrderId === order._id}
                            className="input-field !w-auto !py-1 text-xs font-bold border-slate-300 focus:ring-[#1E3A8A]"
                          >
                            <option value="pending">Pending</option>
                            <option value="accepted">Accept Order</option>
                            <option value="packed">Mark Packed</option>
                            <option value="shipped">Ship Order</option>
                            <option value="delivered">Mark Delivered</option>
                            <option value="cancelled">Cancel Order</option>
                          </select>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <p className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Purchased Store Items</p>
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
                      <div className="text-slate-500 text-[11px]">
                        <span>Payment Status: </span>
                        <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                          ✓ Paid via Razorpay
                        </span>
                      </div>

                      <div className="flex items-baseline gap-2">
                        <span className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Seller Net Earnings:</span>
                        <span className="font-extrabold text-[#0F172A] text-base">
                          ₹{Number(order.mySubtotal || 0).toLocaleString("en-IN")}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ═══ Tab: Customers ═══ */}
      {tab === "customers" && (
        <div className="dash-animate-in space-y-6">
          <div className="flex justify-between items-center flex-wrap gap-3 pb-2 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A] tracking-tight">Customer Directory</h2>
              <p className="text-xs text-[#475569] mt-0.5">View verified buyer profiles, total order counts, and cumulative store spend</p>
            </div>
            <span className="text-xs font-bold text-[#1E3A8A] bg-[#EEF4FF] px-3 py-1.5 rounded-xl border border-[#DBEAFE]">
              Total Buyers: {customerList.length}
            </span>
          </div>

          {/* Customer Search Bar */}

          <div className="dash-card bg-white rounded-2xl p-4 border border-slate-200/80">
            <input
              type="text"
              placeholder="Search by Customer Name, Email..."
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              className="input-field text-xs max-w-md"
            />
          </div>

          <div className="dash-card bg-white rounded-2xl p-0 overflow-hidden border border-slate-200/80">
            {customerList.length === 0 ? (
              <div className="p-16 text-center text-xs text-slate-500">
                No customer purchase profiles recorded yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-400 font-bold uppercase text-[10px] tracking-wider">
                      <th className="p-3.5 pl-5">Customer Profile</th>
                      <th className="p-3.5">Total Orders</th>
                      <th className="p-3.5">Total Spend</th>
                      <th className="p-3.5">Customer Status</th>
                      <th className="p-3.5 text-right pr-5">Last Order Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                    {customerList.map((cust) => (
                      <tr key={cust.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="p-3.5 pl-5">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-[#1E3A8A] text-white font-bold text-xs flex items-center justify-center">
                              {cust.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-bold text-slate-900">{cust.name}</p>
                              <p className="text-[11px] text-slate-400">{cust.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 font-semibold text-slate-900">{cust.totalOrders} order{cust.totalOrders !== 1 ? "s" : ""}</td>
                        <td className="p-3.5 font-extrabold text-[#0F172A]">₹{cust.totalSpent.toLocaleString("en-IN")}</td>
                        <td className="p-3.5">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            cust.totalOrders > 2
                              ? "bg-purple-50 text-purple-700 border border-purple-200"
                              : cust.totalOrders > 1
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : "bg-slate-100 text-slate-700 border border-slate-200"
                          }`}>
                            {cust.totalOrders > 2 ? "VIP Buyer" : cust.totalOrders > 1 ? "Repeat Customer" : "New Customer"}
                          </span>
                        </td>
                        <td className="p-3.5 text-right pr-5 text-slate-500">
                          {cust.lastOrderDate ? new Date(cust.lastOrderDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "N/A"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ═══ Tab: Profile & Settings ═══ */}
      {tab === "profile-settings" && (
        <div className="dash-animate-in space-y-5 max-w-3xl">
          <div className="flex justify-between items-center flex-wrap gap-3 pb-2 border-b border-slate-200">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A]">Profile & Settings</h2>
              <p className="text-xs text-[#475569] mt-0.5">View and manage your account details, store info, and contact settings</p>
            </div>
            <div className="flex gap-2">
              {!isEditingProfile ? (
                <button onClick={() => setIsEditingProfile(true)} className="px-4 py-2 rounded-xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-bold text-xs shadow-xs">
                  Edit Profile
                </button>
              ) : (
                <>
                  <button onClick={handleCancelProfileEdit} className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs">
                    Cancel
                  </button>
                  <button onClick={handleSaveProfile} disabled={savingProfile} className="px-4 py-2 rounded-xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-bold text-xs">
                    {savingProfile ? "Saving..." : "Save Changes"}
                  </button>
                </>
              )}
            </div>
          </div>

          {profileSaved && (
            <div className="p-3 rounded-xl bg-[#EEF4FF] text-[#1E3A8A] border border-[#DBEAFE] text-xs font-bold animate-fade-in">
              ✓ Profile & Store Settings saved successfully to MongoDB.
            </div>
          )}

          {profileError && (
            <div className="p-3 rounded-xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold animate-fade-in">
              ⚠️ {profileError}
            </div>
          )}

          <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-slate-900 text-white font-black text-2xl flex items-center justify-center border-2 border-slate-200 shadow-sm">
              {profileForm.storeName?.charAt(0)?.toUpperCase() || "S"}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-slate-900">{profileForm.storeName}</h3>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1E3A8A] border border-[#DBEAFE]">
                  Active Seller
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{profileForm.storeDesc}</p>
            </div>
          </div>

          {!isEditingProfile ? (
            <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4 text-xs">
              <h3 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] pb-2 border-b border-slate-100">
                Account & Store Information
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Store Name</span>
                  <span className="font-bold text-slate-900 text-sm">{profileForm.storeName}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Owner Name</span>
                  <span className="font-bold text-slate-900 text-sm">{profileForm.name}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Email</span>
                  <span className="font-bold text-slate-800">{profileForm.email}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Phone Number</span>
                  <span className="font-bold text-slate-800">{profileForm.phone}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Support Email</span>
                  <span className="font-bold text-slate-800">{profileForm.supportEmail}</span>
                </div>
                <div>
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Store Logo URL</span>
                  <span className="font-semibold text-slate-600">{profileForm.storeBanner ? profileForm.storeBanner : "Not set (Default Icon)"}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Business Address</span>
                  <span className="font-bold text-slate-800">{profileForm.businessAddress}</span>
                </div>
                <div className="sm:col-span-2">
                  <span className="text-slate-400 font-bold uppercase tracking-wider block text-[10px]">Store Description</span>
                  <span className="font-medium text-slate-700">{profileForm.storeDesc}</span>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4 text-xs">
              <h3 className="font-bold text-slate-900 text-sm pb-2 border-b border-slate-100">Edit Store & Profile Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Owner Name</label>
                  <input
                    type="text"
                    className="input-field text-xs"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Email</label>
                  <input
                    type="email"
                    className="input-field text-xs"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Store Name</label>
                  <input
                    type="text"
                    className="input-field text-xs"
                    value={profileForm.storeName}
                    onChange={(e) => setProfileForm({ ...profileForm, storeName: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Phone Number</label>
                  <input
                    type="text"
                    className="input-field text-xs"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Support Email</label>
                  <input
                    type="email"
                    className="input-field text-xs"
                    value={profileForm.supportEmail}
                    onChange={(e) => setProfileForm({ ...profileForm, supportEmail: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Store Logo URL</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    className="input-field text-xs"
                    value={profileForm.storeBanner}
                    onChange={(e) => setProfileForm({ ...profileForm, storeBanner: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-semibold mb-1">Business Address</label>
                  <input
                    type="text"
                    className="input-field text-xs"
                    value={profileForm.businessAddress}
                    onChange={(e) => setProfileForm({ ...profileForm, businessAddress: e.target.value })}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-semibold mb-1">Store Description</label>
                  <textarea
                    rows={3}
                    className="input-field text-xs"
                    value={profileForm.storeDesc}
                    onChange={(e) => setProfileForm({ ...profileForm, storeDesc: e.target.value })}
                  />
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ═══ Redesigned Add/Edit Product Modal (Shopify/Amazon Seller Style Layout) ═══ */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 border border-slate-200 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-[#0F172A] text-lg">
                  {editingId ? "Edit Product Details" : "Add New Product"}
                </h3>
                <p className="text-xs text-[#475569] mt-0.5">
                  Provide product information and upload high-quality cover imagery
                </p>
              </div>
              <button
                onClick={closeProductModal}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-900 font-bold text-xs flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>

            {productError && (
              <div className="p-3.5 rounded-2xl bg-red-50 text-red-700 border border-red-200 text-xs font-bold animate-fade-in">
                ⚠️ {productError}
              </div>
            )}

            <form onSubmit={handleProductSubmit} className="space-y-6">
              {/* 2-Column Shopify / Amazon Central Layout */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 text-xs">
                {/* Left Column (~65%): Form Inputs */}
                <div className="md:col-span-7 space-y-4">
                  {/* Product Title */}
                  <div>
                    <label className="block text-slate-900 font-bold mb-1">Product Title</label>
                    <input
                      type="text"
                      name="name"
                      placeholder="e.g. Sony WH-1000XM5 Wireless Headphones"
                      className="input-field text-xs"
                      value={form.name}
                      onChange={handleFormChange}
                      required
                    />
                  </div>

                  {/* Category Dropdown & Custom Category Input */}
                  <div>
                    <label className="block text-slate-900 font-bold mb-1">Category</label>
                    <select
                      name="category"
                      value={isAddingNewCategory ? "NEW_CATEGORY_OPTION" : form.category}
                      onChange={(e) => {
                        if (e.target.value === "NEW_CATEGORY_OPTION") {
                          setIsAddingNewCategory(true);
                          setCustomCategory("");
                          setForm({ ...form, category: "" });
                        } else {
                          setIsAddingNewCategory(false);
                          setCustomCategory("");
                          setForm({ ...form, category: e.target.value });
                        }
                      }}
                      className="input-field text-xs w-full font-semibold"
                      required={!isAddingNewCategory}
                    >
                      <option value="NEW_CATEGORY_OPTION" className="font-extrabold text-[#1E3A8A] bg-[#EEF4FF]">
                        + Add New Category
                      </option>
                      {CATEGORIES_LIST.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>

                    {/* Inline Custom Category Input */}
                    {isAddingNewCategory && (
                      <div className="mt-2 space-y-1 animate-fade-in">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Enter new category name (e.g. Sports, Jewelry)..."
                            className="input-field text-xs flex-1"
                            value={customCategory}
                            onChange={(e) => {
                              setCustomCategory(e.target.value);
                              setForm({ ...form, category: e.target.value });
                            }}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => {
                              setIsAddingNewCategory(false);
                              setCustomCategory("");
                              setForm({ ...form, category: "Electronics" });
                            }}
                            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs whitespace-nowrap"
                          >
                            Cancel Custom
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          ✨ Custom category will be saved with this product listing.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Price & Stock Row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-900 font-bold mb-1">Price (₹)</label>
                      <input
                        type="number"
                        name="price"
                        placeholder="24990"
                        className="input-field text-xs"
                        value={form.price}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-slate-900 font-bold mb-1">Stock Units</label>
                      <input
                        type="number"
                        name="stock"
                        placeholder="15"
                        className="input-field text-xs"
                        value={form.stock}
                        onChange={handleFormChange}
                        required
                      />
                    </div>
                  </div>

                  {/* Product Description */}
                  <div>
                    <label className="block text-slate-900 font-bold mb-1">Product Description</label>
                    <textarea
                      name="description"
                      rows={4}
                      placeholder="Include key feature specifications, dimensions, and warranty highlights..."
                      className="input-field text-xs"
                      value={form.description}
                      onChange={handleFormChange}
                      required
                    />
                  </div>
                </div>

                {/* Right Column (~35%): Drag and Drop Image Box with Live Preview */}
                <div className="md:col-span-5 space-y-2">
                  <label className="block text-slate-900 font-bold">Product Cover Image</label>

                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleFileSelect(e.target.files[0]);
                      }
                    }}
                    className="hidden"
                  />

                  <div
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative w-full aspect-square rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center p-4 text-center cursor-pointer overflow-hidden ${
                      isDragging
                        ? "border-[#1E3A8A] bg-[#EEF4FF]/60 ring-4 ring-[#1E3A8A]/10"
                        : imagePreview
                        ? "border-slate-200 bg-slate-50"
                        : "border-slate-300 hover:border-[#1E3A8A] bg-slate-50 hover:bg-[#EEF4FF]/30"
                    }`}
                  >
                    {imagePreview ? (
                      <div className="relative w-full h-full group">
                        <img
                          src={imagePreview}
                          alt="Product preview"
                          className="w-full h-full object-cover rounded-xl"
                        />
                        <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity rounded-xl flex items-center justify-center gap-2">
                          <span className="px-3 py-1.5 rounded-xl bg-white text-slate-900 text-xs font-bold shadow-md">
                            Change Image
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div className="w-12 h-12 rounded-2xl bg-[#EEF4FF] text-[#1E3A8A] mx-auto flex items-center justify-center text-xl font-bold">
                          📤
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-xs">
                            Drag & drop cover image here
                          </p>
                          <p className="text-[#1E3A8A] font-bold text-xs hover:underline mt-0.5">
                            or click to browse files
                          </p>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          Supports JPG, PNG, WEBP up to 5MB
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Bottom Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeProductModal}
                  className="px-5 py-3 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingProduct}
                  className="px-7 py-3 rounded-2xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-bold text-xs shadow-[0_12px_24px_rgba(30,58,138,0.18)] transition-all disabled:opacity-40"
                >
                  {submittingProduct
                    ? "Saving Product..."
                    : editingId
                    ? "Save Changes"
                    : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default SalesDashboard;
