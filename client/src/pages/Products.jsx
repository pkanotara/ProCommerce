import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";
import ProductDetailModal from "../components/ProductDetailModal";
import Hero from "../components/Hero";
import CategoryGrid from "../components/CategoryGrid";
import Footer from "../components/Footer";
import { useAuth } from "../context/AuthContext";

const CATEGORIES_LIST = [
  "All Categories",
  "Electronics",
  "Fashion",
  "Home",
  "Beauty",
  "Books",
  "Gaming",
  "Accessories",
];

const SORT_OPTIONS = [
  { label: "Featured / Newest", value: "newest" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Name: A to Z", value: "name-asc" },
];

const Products = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(new Set());
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortOption, setSortOption] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Quick Detail Modal
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Sync search & category from URL query parameters
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const searchParam = params.get("search") || params.get("keyword") || "";
    const categoryParam = params.get("category") || "";
    if (searchParam !== search) setSearch(searchParam);
    if (categoryParam !== category) setCategory(categoryParam);
  }, [location.search]);

  const fetchProducts = async (p = page) => {
    setLoading(true);
    try {
      const params = { page: p, limit: 12 };
      if (search) params.keyword = search;
      if (category && category !== "All Categories") params.category = category;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;

      const res = await api.get("/products", { params });
      let fetchedProducts = res.data.products || [];

      // Filter availability if requested
      if (inStockOnly) {
        fetchedProducts = fetchedProducts.filter((prod) => Number(prod.stock || 0) > 0);
      }

      // Client-side sorting
      if (sortOption === "price-asc") {
        fetchedProducts.sort((a, b) => (a.price || 0) - (b.price || 0));
      } else if (sortOption === "price-desc") {
        fetchedProducts.sort((a, b) => (b.price || 0) - (a.price || 0));
      } else if (sortOption === "name-asc") {
        fetchedProducts.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
      }

      setProducts(fetchedProducts);
      setTotalPages(res.data.pages || 1);
      setPage(res.data.page || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    if (!user) return;
    try {
      const res = await api.get("/wishlist");
      const ids = new Set(res.data.wishlist.map((p) => p._id || p));
      setWishlistIds(ids);
    } catch {
      /* guest mode */
    }
  };

  useEffect(() => {
    fetchProducts(1);
    fetchWishlist();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, sortOption, inStockOnly]);

  const handleFilterSubmit = (e) => {
    e.preventDefault();
    fetchProducts(1);
  };

  const handleClearFilters = () => {
    setSearch("");
    setCategory("");
    setMinPrice("");
    setMaxPrice("");
    setInStockOnly(false);
    setSortOption("newest");
    setTimeout(() => fetchProducts(1), 0);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-between">
      <main className="page-container animate-fade-in">
        {/* Modern Hero Banner */}
        <Hero onExploreClick={() => {
          const el = document.getElementById("shop-catalog");
          if (el) el.scrollIntoView({ behavior: "smooth" });
        }} />

        {/* Department Categories Section */}
        <CategoryGrid
          selectedCategory={category}
          onSelectCategory={(catVal) => {
            setCategory(catVal);
            setPage(1);
          }}
        />

        {/* Catalog Section Header & Filter Toolbar */}
        <div id="shop-catalog" className="mb-8 space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Explore Store Catalog</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {products.length} item{products.length !== 1 ? "s" : ""} available from verified sellers
              </p>
            </div>
          </div>

          {/* Clean Unified Toolbar Filter */}
          <form
            onSubmit={handleFilterSubmit}
            className="dash-card bg-white rounded-2xl p-4 border border-slate-200/80 space-y-3"
          >
            <div className="flex flex-wrap items-center gap-3">
              {/* Search */}
              <div className="flex-1 min-w-[200px]">
                <input
                  type="text"
                  placeholder="Search products by name or keywords..."
                  className="input-field text-xs"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  id="search-products"
                />
              </div>

              {/* Category Selector */}
              <select
                value={category || "All Categories"}
                onChange={(e) => {
                  setCategory(e.target.value === "All Categories" ? "" : e.target.value);
                  setPage(1);
                }}
                className="input-field text-xs w-44 bg-white"
              >
                {CATEGORIES_LIST.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              {/* Min & Max Price */}
              <input
                type="number"
                placeholder="Min ₹"
                className="input-field w-28 text-xs"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
                min={0}
              />
              <input
                type="number"
                placeholder="Max ₹"
                className="input-field w-28 text-xs"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                min={0}
              />

              {/* Sort By Dropdown */}
              <select
                value={sortOption}
                onChange={(e) => setSortOption(e.target.value)}
                className="input-field text-xs font-semibold w-44 bg-white"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {/* Availability Filter Toggle */}
              <label className="flex items-center gap-2 text-xs text-slate-700 font-semibold cursor-pointer px-2">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                In Stock Only
              </label>

              {/* Apply & Reset Buttons */}
              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors"
                id="btn-filter"
              >
                Filter
              </button>
              <button
                type="button"
                onClick={handleClearFilters}
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs transition-colors"
                id="btn-clear-filter"
              >
                Reset
              </button>
            </div>
          </form>
        </div>

        {/* Product Grid / Skeleton Loaders */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {[...Array(8)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 animate-pulse space-y-3"
              >
                <div className="aspect-square bg-slate-100 rounded-xl" />
                <div className="h-3 bg-slate-100 rounded w-1/3" />
                <div className="h-4 bg-slate-100 rounded w-3/4" />
                <div className="h-5 bg-slate-100 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {products.map((p) => (
                <ProductCard
                  key={p._id}
                  product={p}
                  isWishlisted={wishlistIds.has(p._id)}
                  onWishlistToggle={() => fetchWishlist()}
                  onQuickView={(prod) => setSelectedProduct(prod)}
                />
              ))}
            </div>

            {products.length === 0 && (
              <div className="text-center py-16 bg-white rounded-2xl border border-slate-200/80 my-4 text-xs text-slate-500 space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center font-bold text-lg">
                  🔍
                </div>
                <p className="text-slate-900 font-bold text-base">No matching products found</p>
                <p>Try clearing your category search or price range parameters.</p>
                <button onClick={handleClearFilters} className="btn-secondary text-xs font-semibold">
                  Reset Search
                </button>
              </div>
            )}

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-3 mt-10 mb-8">
                <button
                  onClick={() => fetchProducts(page - 1)}
                  disabled={page <= 1}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold disabled:opacity-40"
                >
                  ← Previous Page
                </button>
                <span className="text-slate-600 text-xs font-bold px-3">
                  Page {page} of {totalPages}
                </span>
                <button
                  onClick={() => fetchProducts(page + 1)}
                  disabled={page >= totalPages}
                  className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold disabled:opacity-40"
                >
                  Next Page →
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Product Quick View & Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
          onBuyNow={() => navigate("/cart")}
        />
      )}

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Products;
