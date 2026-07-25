import { useState } from "react";
import { useCart } from "../context/CartContext";

const ProductDetailModal = ({ product, onClose, onBuyNow }) => {
  const { addToCart } = useCart();
  const [selectedQty, setSelectedQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [activeTab, setActiveTab] = useState("details");

  // Product Reviews State
  const [reviewsList, setReviewsList] = useState([
    { id: 1, name: "Rahul S.", rating: 5, date: "12 Jul 2026", comment: "Outstanding build quality and fast delivery!" },
    { id: 2, name: "Priya P.", rating: 4, date: "05 Jul 2026", comment: "Very good product. Exactly as advertised." },
  ]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  if (!product) return null;

  const imgSrc = product.images?.[0] || product.imageUrl || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600";
  const sellerName = product.sellerId?.name || "Verified Seller";

  const handleAddToCart = async () => {
    try {
      await addToCart(product._id, selectedQty);
      setAdded(true);
      setTimeout(() => setAdded(false), 2500);
    } catch (err) {
      alert(err.response?.data?.message || "Please sign in to add items to cart");
    }
  };

  const handleAddReview = (e) => {
    e.preventDefault();
    if (!newComment) return;
    setReviewsList([
      { id: Date.now(), name: "You (Verified Buyer)", rating: Number(newRating), date: "Today", comment: newComment },
      ...reviewsList,
    ]);
    setNewComment("");
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 animate-scale-in">
        {/* Modal Header */}
        <div className="sticky top-0 bg-white/90 backdrop-blur-md px-6 py-4 border-b border-slate-100 flex items-center justify-between z-10">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 text-slate-800">
              In Stock ({product.stock})
            </span>
            <span className="text-xs text-slate-400 font-medium">• Sold by {sellerName}</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold text-xs transition-colors"
          >
            ✕
          </button>
        </div>

        <div className="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Product Image */}
          <div className="space-y-3">
            <div className="aspect-square rounded-xl bg-[#f8fafc] border border-slate-100 overflow-hidden flex items-center justify-center relative">
              <img
                src={imgSrc}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {product.images.map((img, i) => (
                  <img
                    key={i}
                    src={img}
                    alt=""
                    className="w-14 h-14 object-cover rounded-lg border border-slate-200 cursor-pointer hover:border-slate-900"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Product Details & Actions */}
          <div className="flex flex-col justify-between space-y-6">
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                {product.category || "General"}
              </p>
              <h2 className="text-2xl font-bold text-slate-900 leading-snug mb-2">
                {product.name}
              </h2>
              
              {/* Rating */}
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs text-slate-600 font-bold">4.8 / 5.0 Rating</span>
                <span className="text-xs text-slate-400">({reviewsList.length} reviews)</span>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-3xl font-extrabold text-slate-900 tracking-tight">
                  ₹{Number(product.price).toLocaleString("en-IN")}
                </span>
              </div>

              <p className="text-slate-600 text-xs leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Quantity Selector */}
              <div className="flex items-center gap-4 mb-6">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">Quantity:</span>
                <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                  <button
                    onClick={() => setSelectedQty(Math.max(1, selectedQty - 1))}
                    className="w-8 h-8 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-bold text-xs text-slate-900">
                    {selectedQty}
                  </span>
                  <button
                    onClick={() => setSelectedQty(selectedQty + 1)}
                    className="w-8 h-8 flex items-center justify-center font-bold text-slate-600 hover:bg-slate-200 transition-colors"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              {added && (
                <div className="bg-slate-900 text-white text-xs px-3 py-2 rounded-xl text-center font-semibold">
                  Item added to cart
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleAddToCart}
                  className="btn-secondary w-full text-xs font-semibold !py-3"
                >
                  Add to Cart
                </button>
                <button
                  onClick={() => {
                    handleAddToCart();
                    if (onBuyNow) onBuyNow();
                  }}
                  className="btn-emerald w-full text-xs font-bold !py-3"
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Specification & Details */}
        <div className="border-t border-slate-200 px-6 md:px-8 py-5 bg-[#fafafa]">
          <div className="flex gap-4 border-b border-slate-100 pb-2 mb-3">
            <span className="text-xs font-bold pb-1 text-slate-900 border-b-2 border-slate-900">
              Specification & Details
            </span>
          </div>

          <div className="text-xs text-slate-600 space-y-1">
            <p>• SKU Reference: SK-PROD-{(product._id || "100").slice(-6).toUpperCase()}</p>
            <p>• Category: {product.category}</p>
            <p>• Seller: {sellerName}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailModal;
