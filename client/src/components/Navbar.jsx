import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

const Navbar = () => {
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // Navigation states
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [hasUnreadNotification, setHasUnreadNotification] = useState(true);
  const [wishlistCount, setWishlistCount] = useState(0);

  // Real-Time Live Search States
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchOverlayOpen, setSearchOverlayOpen] = useState(false);

  const dropdownRef = useRef(null);
  const searchRef = useRef(null);
  const notifRef = useRef(null);

  // Sample buyer notifications list
  const notificationsList = [
    { id: 1, title: "Order Verified", message: "Your recent payment was verified successfully.", time: "10 mins ago" },
    { id: 2, title: "Welcome to ProCommerce", message: "Discover premium products from verified sellers.", time: "1 hour ago" },
  ];

  // Fetch Wishlist count
  const fetchWishlistCount = async () => {
    if (!user) {
      setWishlistCount(0);
      return;
    }
    try {
      const res = await api.get("/wishlist");
      setWishlistCount(res.data.wishlist?.length || 0);
    } catch {
      setWishlistCount(0);
    }
  };

  useEffect(() => {
    fetchWishlistCount();
  }, [user, location.pathname]);

  // Close dropdowns on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setSearchOverlayOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Debounced live search fetching from MongoDB backend
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setSearchOverlayOpen(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearchLoading(true);
      try {
        const res = await api.get("/products", {
          params: { keyword: searchQuery.trim(), limit: 6 },
        });
        setSearchResults(res.data.products || []);
        setSearchOverlayOpen(true);
      } catch (err) {
        console.error(err);
      } finally {
        setSearchLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleLogout = () => {
    logout();
    setProfileDropdownOpen(false);
    navigate("/login");
    setMobileOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchOverlayOpen(false);
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate("/");
    }
  };

  const handleSelectProductResult = (productId) => {
    setSearchOverlayOpen(false);
    setSearchQuery("");
    navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const getLogoTarget = () => {
    if (user?.role === "salesperson") return "/sales-dashboard";
    if (user?.role === "admin") return "/admin-dashboard";
    return "/";
  };

  // Hide top Navbar on auth pages and dashboards where separate layouts exist
  if (
    location.pathname === "/sales-dashboard" ||
    location.pathname === "/admin-dashboard" ||
    location.pathname === "/login" ||
    location.pathname === "/register"
  ) {
    return null;
  }

  return (
    <header className="sticky top-0 z-50 py-3 px-4 sm:px-6 lg:px-8 bg-[#f8fafc]">
      <div className="max-w-7xl mx-auto bg-white/90 backdrop-blur-xl border border-slate-200/80 rounded-2xl shadow-sm px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* ── Left: Brand Logo ── */}
        <Link
          to={getLogoTarget()}
          className="flex items-center gap-2.5 group flex-shrink-0"
          onClick={() => setMobileOpen(false)}
        >
          <div className="w-9 h-9 rounded-xl bg-slate-900 text-white font-black text-sm flex items-center justify-center group-hover:bg-[#1E3A8A] transition-colors shadow-xs">
            P
          </div>
          <span className="font-extrabold text-base text-slate-900 tracking-tight">
            Pro<span className="text-[#1E3A8A]">Commerce</span>
          </span>
        </Link>

        {/* ── Center: Functional Debounced Live Search Bar ── */}
        <div className="flex-1 max-w-xl relative hidden sm:block" ref={searchRef}>
          <form onSubmit={handleSearchSubmit} className="relative">
            <svg
              className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search products, brands, categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                if (searchResults.length > 0) setSearchOverlayOpen(true);
              }}
              className="w-full pl-11 pr-10 py-2.5 rounded-full border border-slate-200 bg-slate-50 text-xs text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10 transition-all duration-200"
            />
            {searchLoading && (
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-[#1E3A8A] border-t-transparent rounded-full animate-spin" />
            )}
          </form>

          {/* Live Search Overlay Dropdown */}
          {searchOverlayOpen && (
            <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-200/80 rounded-2xl shadow-xl py-2 z-50 animate-fade-in text-xs max-h-96 overflow-y-auto">
              {searchResults.length === 0 ? (
                <div className="p-4 text-center text-slate-500">
                  <p className="font-semibold text-slate-800">No products found</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">Try searching with a different term</p>
                </div>
              ) : (
                <>
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                    Live Search Results ({searchResults.length})
                  </div>
                  <div className="divide-y divide-slate-100">
                    {searchResults.map((prod) => {
                      const img = prod.images?.[0] || prod.imageUrl || "";
                      return (
                        <div
                          key={prod._id}
                          onClick={() => handleSelectProductResult(prod._id)}
                          className="flex items-center gap-3 p-3 hover:bg-slate-50 cursor-pointer transition-colors"
                        >
                          <img
                            src={img}
                            alt={prod.name}
                            className="w-10 h-10 object-cover rounded-lg border border-slate-100 bg-slate-50"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-slate-900 truncate">{prod.name}</p>
                            <p className="text-[10px] text-slate-400">
                              {prod.category} · Seller: {prod.sellerId?.name || "Verified Store"}
                            </p>
                          </div>
                          <span className="font-extrabold text-[#1E3A8A] text-xs">
                            ₹{Number(prod.price).toLocaleString("en-IN")}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <button
                    onClick={handleSearchSubmit}
                    className="w-full text-center py-2.5 bg-slate-50 hover:bg-slate-100 text-[#1E3A8A] font-bold border-t border-slate-100 text-xs transition-colors"
                  >
                    View all matching results →
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* ── Right: Essential Actions Only ── */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {/* Wishlist ❤️ */}
          <Link
            to="/wishlist"
            className="p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors relative"
            title="Wishlist"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Shopping Cart 🛒 */}
          <Link
            to="/cart"
            className="p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors relative"
            title="Shopping Cart"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            {itemCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-[#1E3A8A] text-white text-[10px] font-bold rounded-full flex items-center justify-center px-1">
                {itemCount}
              </span>
            )}
          </Link>

          {/* Notifications 🔔 Panel */}
          <div className="relative hidden sm:block" ref={notifRef}>
            <button
              onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                setHasUnreadNotification(false);
              }}
              className="p-2.5 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors relative"
              title="Notifications"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {hasUnreadNotification && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[#1E3A8A] rounded-full" />
              )}
            </button>

            {/* Notifications Dropdown Panel */}
            {notificationsOpen && (
              <div className="absolute right-0 mt-3 w-80 bg-white border border-slate-200/80 rounded-2xl shadow-xl p-4 z-50 animate-fade-in text-xs space-y-3">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 font-bold text-slate-900">
                  <span>Notifications</span>
                  <span className="text-[10px] text-[#1E3A8A]">Mark all as read</span>
                </div>
                <div className="space-y-2">
                  {notificationsList.map((n) => (
                    <div key={n.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-0.5">
                      <div className="flex justify-between items-center font-bold text-slate-900">
                        <span>{n.title}</span>
                        <span className="text-[9px] text-slate-400 font-normal">{n.time}</span>
                      </div>
                      <p className="text-slate-600 text-[11px]">{n.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Avatar & Dropdown Menu */}
          {user ? (
            <div className="relative pl-1" ref={dropdownRef}>
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="w-9 h-9 rounded-full bg-slate-900 text-white font-bold flex items-center justify-center text-xs border-2 border-slate-100 hover:border-[#1E3A8A] transition-all shadow-xs"
                title="Account Menu"
              >
                {user.name?.charAt(0).toUpperCase() || "U"}
              </button>

              {/* Profile Dropdown Menu */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-3 w-56 bg-white border border-slate-200/80 rounded-2xl shadow-xl py-2 z-50 animate-fade-in text-xs">
                  {/* Header info */}
                  <div className="px-4 py-2.5 border-b border-slate-100">
                    <p className="font-bold text-slate-900 truncate">{user.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                    <span className="inline-block mt-1 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EEF4FF] text-[#1E3A8A] border border-[#DBEAFE]">
                      {user.role === "salesperson" ? "Seller Account" : user.role === "admin" ? "Platform Admin" : "Verified Buyer"}
                    </span>
                  </div>

                  {/* Dropdown Links */}
                  <div className="py-1">
                    <Link
                      to="/profile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-semibold"
                    >
                      <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      My Profile
                    </Link>

                    <Link
                      to="/orders"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-semibold"
                    >
                      <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      My Orders
                    </Link>

                    <Link
                      to="/addresses"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-semibold"
                    >
                      <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      Addresses
                    </Link>
                  </div>

                  {/* Dropdown Logout */}
                  <div className="pt-1 border-t border-slate-100">
                    <button
                      onClick={handleLogout}
                      className="w-full text-left flex items-center gap-2.5 px-4 py-2 text-red-600 hover:bg-red-50 font-bold"
                    >
                      <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <Link
                to="/login"
                className="text-xs text-slate-700 hover:text-slate-900 font-semibold px-3 py-2"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-xs font-bold transition-all duration-200 shadow-xs hover:shadow-md"
              >
                Create Account
              </Link>
            </div>
          )}

          {/* Mobile Hamburger Toggle */}
          <button
            className="sm:hidden text-slate-700 p-2"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="sm:hidden max-w-7xl mx-auto mt-2 bg-white border border-slate-200 rounded-2xl px-5 py-4 space-y-3 animate-fade-in shadow-xl text-xs">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search products, brands, categories..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs"
            />
          </form>

          <Link to="/" onClick={() => setMobileOpen(false)} className="block font-semibold text-slate-800 py-1.5">
            Browse Store
          </Link>
          {user && (
            <>
              <Link to="/profile" onClick={() => setMobileOpen(false)} className="block font-semibold text-slate-800 py-1.5">
                My Profile
              </Link>
              <Link to="/orders" onClick={() => setMobileOpen(false)} className="block font-semibold text-slate-800 py-1.5">
                My Orders
              </Link>
              <Link to="/addresses" onClick={() => setMobileOpen(false)} className="block font-semibold text-slate-800 py-1.5">
                Addresses
              </Link>
            </>
          )}

          {user ? (
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="font-bold text-slate-900">{user.name}</span>
              <button onClick={handleLogout} className="text-red-600 font-semibold">
                Logout
              </button>
            </div>
          ) : (
            <div className="flex gap-2 pt-3 border-t border-slate-100">
              <Link to="/login" className="btn-secondary text-xs flex-1 text-center" onClick={() => setMobileOpen(false)}>Sign In</Link>
              <Link to="/register" className="px-4 py-2 rounded-xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-xs flex-1 text-center font-bold" onClick={() => setMobileOpen(false)}>Create Account</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
