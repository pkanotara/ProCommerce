import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

const ProductCard = ({ product, onWishlistToggle, isWishlisted, onQuickView }) => {
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);

  const imgSrc = product.images?.[0] || product.imageUrl || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600";
  const stock = Number(product.stock || 0);

  const currentPrice = Number(product.price || 0);
  const originalPrice = Math.round(currentPrice * 1.25);
  const discountPercent = 20;

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    setAdding(true);
    try {
      await addToCart(product._id, 1);
    } catch (err) {
      alert(err.response?.data?.message || "Please sign in to add to cart");
    } finally {
      setTimeout(() => setAdding(false), 1200);
    }
  };

  const handleQuickView = (e) => {
    e.stopPropagation();
    onQuickView?.(product);
  };

  const toggleWishlist = async (e) => {
    e.stopPropagation();
    try {
      await api.post(`/wishlist/${product._id}`);
      onWishlistToggle?.();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update wishlist");
    }
  };

  const getStockBadge = () => {
    if (stock === 0) return { label: "Sold Out", bg: "bg-red-50 text-red-700 border-red-100" };
    if (stock <= 5) return { label: `Low Stock (${stock})`, bg: "bg-amber-50 text-amber-700 border-amber-100" };
    return { label: "In Stock", bg: "bg-[#EEF4FF] text-[#1E3A8A] border-[#DBEAFE]" };
  };

  const stockBadge = getStockBadge();

  return (
    <div
      onClick={handleQuickView}
      className="group cursor-pointer bg-white rounded-3xl border border-[#E5E7EB] p-4 transition-all duration-300 hover:shadow-[0_15px_40px_rgba(15,23,42,0.08)] hover:-translate-y-1 flex flex-col justify-between"
    >
      {/* Image Container with Zoom & Floating Badges */}
      <div className="relative aspect-square bg-slate-50 rounded-2xl overflow-hidden flex items-center justify-center border border-slate-100 mb-3.5">
        <img
          src={imgSrc}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Top Left Category Badge & Discount */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 items-start">
          <span className="bg-slate-900/90 backdrop-blur-md text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md shadow-xs">
            {product.category || "General"}
          </span>
          <span className="bg-[#1E3A8A] text-white text-[9px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
            -{discountPercent}% OFF
          </span>
        </div>

        {/* Wishlist Heart Button */}
        {user && (
          <button
            onClick={toggleWishlist}
            className="absolute top-2.5 right-2.5 w-8.5 h-8.5 rounded-full bg-white/90 backdrop-blur-md shadow-sm flex items-center justify-center transition-transform hover:scale-110 active:scale-95"
            title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
          >
            <svg
              className={`w-4 h-4 transition-colors ${
                isWishlisted ? "fill-red-500 stroke-red-500" : "stroke-slate-600 fill-none"
              }`}
              viewBox="0 0 24 24"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </button>
        )}
      </div>

      {/* Product Details */}
      <div className="space-y-2 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[11px] mb-1">
            {/* Rating uses Warm Amber #F59E0B */}
            <div className="flex items-center gap-1">
              <span className="text-[#F59E0B] font-extrabold">★ 4.8</span>
              <span className="text-slate-400 font-medium">(24)</span>
            </div>
            <span className={`px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-[9px] border ${stockBadge.bg}`}>
              {stockBadge.label}
            </span>
          </div>

          <h3 className="font-bold text-[#0F172A] text-sm truncate group-hover:text-[#1E3A8A] transition-colors">
            {product.name}
          </h3>

          <p className="text-[11px] text-[#475569] font-medium mt-0.5">
            Seller: <span className="text-slate-700 font-semibold">{product.sellerId?.name || "Verified Store"}</span>
          </p>
        </div>

        {/* Pricing & CTA Buttons */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-extrabold text-[#0F172A] tracking-tight">
              ₹{currentPrice.toLocaleString("en-IN")}
            </span>
            <span className="text-xs text-slate-400 line-through font-medium">
              ₹{originalPrice.toLocaleString("en-IN")}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleQuickView}
              className="py-2 px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-bold transition-all duration-200"
            >
              Quick View
            </button>

            <button
              onClick={handleAddToCart}
              disabled={stock === 0}
              className="py-2 px-3 rounded-xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white text-xs font-bold transition-all duration-200 shadow-xs hover:shadow-md disabled:opacity-40"
            >
              {adding ? "Added!" : "+ Add Cart"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
