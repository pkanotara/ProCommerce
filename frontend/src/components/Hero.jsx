import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Hero = ({ onExploreClick }) => {
  const { user } = useAuth();

  return (
    <div className="relative overflow-hidden rounded-3xl bg-white text-slate-900 mb-12 border border-slate-200/80 shadow-sm">
      {/* Soft, barely visible background glow accents (5-8% opacity) */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#1E3A8A]/[0.06] rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-[#1D4ED8]/[0.05] rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-12 py-16 sm:py-20 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Column: Clean Headline & Action Buttons */}
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 text-[#1E3A8A] text-xs font-bold uppercase tracking-widest px-3.5 py-1.5 rounded-full bg-[#EEF4FF] border border-[#DBEAFE]">
            <span className="w-2 h-2 rounded-full bg-[#1E3A8A] animate-pulse" />
            Verified Multi-Vendor Marketplace
          </div>

          {/* Clean text hierarchy: Only "Premium" is colored in deep navy */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.15] text-[#0F172A]">
            Discover <span className="text-[#1E3A8A]">Premium</span> Products For Everyday Living
          </h1>

          <p className="text-[#475569] text-base sm:text-lg leading-relaxed max-w-xl">
            Explore curated items from independent verified sellers. Instant Razorpay checkout, live order tracking, and guaranteed authentic quality.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {/* Primary CTA button with 0 12px 24px rgba(30,58,138,.18) shadow */}
            <a
              href="#shop-catalog"
              onClick={onExploreClick}
              className="px-7 py-3.5 rounded-2xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-bold text-sm transition-all duration-200 shadow-[0_12px_24px_rgba(30,58,138,0.18)] hover:shadow-[0_16px_32px_rgba(29,78,216,0.25)] hover:-translate-y-0.5 inline-flex items-center gap-2"
            >
              Explore Store Catalog
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>

            {!user && (
              <Link
                to="/register"
                className="px-6 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm border border-slate-200 transition-all duration-200"
              >
                Become a Seller
              </Link>
            )}
          </div>

          {/* Neutral social proof stats */}
          <div className="pt-6 border-t border-slate-100 flex items-center gap-6 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <span className="text-[#0F172A] font-bold text-sm">100%</span>
              <span>Authentic Items</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-slate-300" />
            <div className="flex items-center gap-2">
              <span className="text-[#0F172A] font-bold text-sm">256-bit</span>
              <span>SSL Encryption</span>
            </div>
            <div className="w-1 h-1 rounded-full bg-slate-300" />
            <div className="flex items-center gap-2">
              <span className="text-[#0F172A] font-bold text-sm">Direct</span>
              <span>Seller Support</span>
            </div>
          </div>
        </div>

        {/* Right Column: Featured Product Showcase */}
        <div className="lg:col-span-5 relative flex justify-center">
          <div className="w-full max-w-sm bg-white border border-[#E5E7EB] rounded-3xl p-5 shadow-[0_15px_40px_rgba(15,23,42,0.08)] animate-float space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-50 border border-slate-100 flex items-center justify-center">
              <img
                src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600"
                alt="Featured Headphone"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 bg-[#1E3A8A] text-white font-extrabold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md shadow-xs">
                Featured Deal
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Audio & Electronics</span>
                <span className="text-xs font-bold text-[#F59E0B]">★ 4.9 <span className="text-slate-400 font-normal">(128)</span></span>
              </div>
              <h3 className="font-bold text-[#0F172A] text-base truncate">Wireless Noise-Canceling Headphones</h3>
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-xl font-extrabold text-[#0F172A]">₹4,999</span>
                <span className="text-xs text-slate-400 line-through font-medium">₹7,999</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
