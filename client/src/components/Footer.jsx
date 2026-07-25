import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-white border-t border-slate-200 mt-20 text-slate-600 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-slate-900 text-white font-black flex items-center justify-center text-sm">
                P
              </div>
              <span className="font-extrabold text-base text-slate-900 tracking-tight">
                Pro<span className="text-[#1E3A8A]">Commerce</span>
              </span>
            </Link>
            <p className="text-slate-500 text-xs leading-relaxed">
              Enterprise multi-vendor e-commerce architecture with role-based access control for Buyers, Sellers, and Platform Administrators.
            </p>
            <div className="flex gap-2 text-slate-400">
              <span className="px-2 py-1 rounded-md bg-slate-100 text-[10px] font-bold text-slate-600">SSL Encrypted</span>
              <span className="px-2 py-1 rounded-md bg-slate-100 text-[10px] font-bold text-slate-600">Razorpay Direct</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-slate-900 mb-3 text-xs uppercase tracking-wider">Shop Categories</h4>
            <ul className="space-y-2 text-slate-600">
              <li><Link to="/?category=Electronics" className="hover:text-emerald-600 transition-colors">Electronics & Gadgets</Link></li>
              <li><Link to="/?category=Fashion" className="hover:text-emerald-600 transition-colors">Fashion & Apparel</Link></li>
              <li><Link to="/?category=Home" className="hover:text-emerald-600 transition-colors">Home & Office</Link></li>
              <li><Link to="/?category=Beauty" className="hover:text-emerald-600 transition-colors">Beauty & Personal Care</Link></li>
              <li><Link to="/?category=Books" className="hover:text-emerald-600 transition-colors">Books & Stationery</Link></li>
            </ul>
          </div>

          {/* Role Portals */}
          <div>
            <h4 className="font-bold text-slate-900 mb-3 text-xs uppercase tracking-wider">Portals & Accounts</h4>
            <ul className="space-y-2 text-slate-600">
              <li><Link to="/register" className="hover:text-emerald-600 transition-colors">Seller Portal Registration</Link></li>
              <li><Link to="/dashboard" className="hover:text-emerald-600 transition-colors">Buyer Dashboard & Orders</Link></li>
              <li><Link to="/cart" className="hover:text-emerald-600 transition-colors">Cart & Checkout</Link></li>
              <li><Link to="/wishlist" className="hover:text-emerald-600 transition-colors">Saved Wishlist</Link></li>
              <li><Link to="/login" className="hover:text-emerald-600 transition-colors">Administrator Portal</Link></li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-bold text-slate-900 mb-3 text-xs uppercase tracking-wider">Platform Updates</h4>
            <p className="text-slate-500 text-xs mb-3">
              Subscribe to receive store updates, seller onboarding guidelines, and featured products.
            </p>
            <form onSubmit={(e) => { e.preventDefault(); alert("Thank you for subscribing to updates."); }} className="space-y-2">
              <input
                type="email"
                placeholder="Enter email address"
                className="input-field text-xs !py-2"
                required
              />
              <button type="submit" className="btn-emerald w-full text-xs font-bold !py-2">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="border-t border-slate-200 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-4">
          <p>© 2026 ProCommerce Platform. All rights reserved.</p>
          <div className="flex gap-4 font-medium text-slate-500">
            <span className="hover:underline cursor-pointer">Privacy Policy</span>
            <span className="hover:underline cursor-pointer">Terms of Platform Use</span>
            <span className="hover:underline cursor-pointer">Seller Standards</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
