import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import ProductCard from "../components/ProductCard";

const Wishlist = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWishlist = async () => {
    setLoading(true);
    try {
      const res = await api.get("/wishlist");
      setItems(res.data.wishlist || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="page-container max-w-7xl animate-fade-in min-h-[70vh]">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Saved Wishlist</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            {items.length} product{items.length !== 1 ? "s" : ""} saved for future purchase
          </p>
        </div>
        <Link to="/" className="text-xs font-semibold text-emerald-600 hover:underline">
          ← Explore Store Catalog
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="dash-card bg-white rounded-2xl p-16 text-center border border-slate-200/80 space-y-4 max-w-md mx-auto my-8">
          <div className="w-16 h-16 rounded-full bg-rose-50 text-rose-500 mx-auto flex items-center justify-center text-2xl font-bold">
            💜
          </div>
          <p className="text-slate-900 font-bold text-lg">Your wishlist is empty</p>
          <p className="text-slate-500 text-xs">
            Save items you love while browsing by clicking the heart button on product cards.
          </p>
          <Link to="/" className="inline-block px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((p) => (
            <ProductCard
              key={p._id}
              product={p}
              isWishlisted={true}
              onWishlistToggle={fetchWishlist}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
