import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import api from "../api/axios";

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const Cart = () => {
  const { cart, fetchCart, updateQuantity, removeFromCart, clearCartLocal } = useCart();
  const { user, updateProfile } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);

  // 3-Step Checkout Stepper State: 1 = Cart, 2 = Address & Shipping, 3 = Payment & Review
  const [checkoutStep, setCheckoutStep] = useState(1);

  // Address Selection State
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [showAddAddressForm, setShowAddAddressForm] = useState(false);
  const [shippingMethod, setShippingMethod] = useState("standard"); // standard = 0, express = 99

  // New Address Form
  const [newAddr, setNewAddr] = useState({
    title: "Home",
    street: "",
    city: "",
    state: "",
    zip: "",
    country: "India",
  });
  const [savingAddr, setSavingAddr] = useState(false);

  useEffect(() => {
    fetchCart().finally(() => setLoading(false));
  }, []);

  // Sync user saved addresses
  useEffect(() => {
    if (user && user.addresses && user.addresses.length > 0) {
      setAddresses(user.addresses);
      const defaultIdx = user.addresses.findIndex((a) => a.isDefault);
      setSelectedAddressIndex(defaultIdx >= 0 ? defaultIdx : 0);
    } else if (user) {
      const defaultProfileAddr = {
        title: "Default Address",
        street: user.street || "123 Commerce Way, Tech Park",
        city: user.city || "Bengaluru",
        state: user.state || "Karnataka",
        zip: user.zip || "560001",
        country: user.country || "India",
        isDefault: true,
      };
      setAddresses([defaultProfileAddr]);
      setSelectedAddressIndex(0);
    }
  }, [user]);

  const handleUpdateQty = async (productId, quantity) => {
    if (quantity < 1) return;
    try {
      await updateQuantity(productId, quantity);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to update quantity");
    }
  };

  const handleRemove = async (productId) => {
    try {
      await removeFromCart(productId);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to remove item");
    }
  };

  const subtotal = cart.items.reduce((sum, item) => {
    const p = item.productId || item.product;
    return sum + (p?.price || 0) * item.quantity;
  }, 0);

  const discount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const shippingFee = shippingMethod === "express" ? 99 : 0;
  const grandTotal = Math.max(0, subtotal - discount + shippingFee);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (["PROMO10", "NAVY", "BLUE"].includes(couponCode.trim().toUpperCase())) {
      setCouponApplied(true);
    } else {
      alert("Invalid coupon code. Try 'PROMO10' or 'NAVY'.");
    }
  };

  const handleSaveNewAddress = async (e) => {
    e.preventDefault();
    setSavingAddr(true);
    try {
      const res = await api.post("/auth/addresses", { ...newAddr, isDefault: true });
      const updatedList = res.data.user.addresses || [];
      setAddresses(updatedList);
      setSelectedAddressIndex(updatedList.length - 1);
      setShowAddAddressForm(false);
      setNewAddr({ title: "Home", street: "", city: "", state: "", zip: "", country: "India" });
    } catch {
      // Fallback
      await updateProfile({
        street: newAddr.street,
        city: newAddr.city,
        state: newAddr.state,
        zip: newAddr.zip,
        country: newAddr.country,
      });
      const fallbackAddr = { ...newAddr, isDefault: true };
      setAddresses([fallbackAddr]);
      setSelectedAddressIndex(0);
      setShowAddAddressForm(false);
    } finally {
      setSavingAddr(false);
    }
  };

  const handleRazorpayPayment = async () => {
    const activeAddress = addresses[selectedAddressIndex] || addresses[0];
    if (!activeAddress || !activeAddress.street) {
      alert("Please select or add a valid delivery address.");
      setCheckoutStep(2);
      return;
    }

    setPaying(true);
    try {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        alert("Razorpay SDK failed to load. Check internet connection.");
        return;
      }

      const { data } = await api.post("/payment/create-order", {
        shippingAddress: activeAddress,
        shippingMethod,
      });

      const options = {
        key: data.keyId,
        amount: data.razorpayOrder.amount,
        currency: data.razorpayOrder.currency,
        name: "ProCommerce Store",
        description: "Order checkout payment",
        order_id: data.razorpayOrder.id,
        handler: async (response) => {
          try {
            await api.post("/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            clearCartLocal();
            alert("🎉 Payment successful! Your order has been placed.");
            navigate("/orders");
          } catch (err) {
            alert(err.response?.data?.message || "Payment verification failed");
          }
        },
        prefill: { name: user?.name, email: user?.email, contact: user?.phone || "" },
        theme: { color: "#1E3A8A" },
      };

      const razorpayInstance = new window.Razorpay(options);
      razorpayInstance.open();
    } catch (err) {
      alert(err.response?.data?.message || "Could not initiate checkout");
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-6 h-6 border-2 border-[#1E3A8A] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const selectedAddress = addresses[selectedAddressIndex] || addresses[0];

  return (
    <div className="page-container max-w-5xl animate-fade-in">
      {/* ── Checkout Progress Stepper ── */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 mb-8 flex items-center justify-between max-w-2xl mx-auto text-xs shadow-xs">
        {/* Step 1: Cart */}
        <button
          onClick={() => setCheckoutStep(1)}
          className={`flex items-center gap-2 font-bold cursor-pointer transition-colors ${
            checkoutStep >= 1 ? "text-[#1E3A8A]" : "text-slate-400"
          }`}
        >
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center font-black ${
              checkoutStep === 1
                ? "bg-[#1E3A8A] text-white shadow-xs"
                : checkoutStep > 1
                ? "bg-[#EEF4FF] text-[#1E3A8A]"
                : "bg-slate-100 text-slate-400"
            }`}
          >
            1
          </span>
          <span>Shopping Cart</span>
        </button>

        <div className={`w-12 sm:w-16 h-0.5 transition-colors ${checkoutStep >= 2 ? "bg-[#1E3A8A]" : "bg-slate-200"}`} />

        {/* Step 2: Address & Shipping */}
        <button
          onClick={() => {
            if (cart.items.length > 0) setCheckoutStep(2);
          }}
          disabled={cart.items.length === 0}
          className={`flex items-center gap-2 font-bold transition-colors ${
            checkoutStep >= 2 ? "text-[#1E3A8A]" : "text-slate-400 cursor-not-allowed"
          }`}
        >
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center font-black ${
              checkoutStep === 2
                ? "bg-[#1E3A8A] text-white shadow-xs"
                : checkoutStep > 2
                ? "bg-[#EEF4FF] text-[#1E3A8A]"
                : "bg-slate-100 text-slate-400"
            }`}
          >
            2
          </span>
          <span>Address & Shipping</span>
        </button>

        <div className={`w-12 sm:w-16 h-0.5 transition-colors ${checkoutStep >= 3 ? "bg-[#1E3A8A]" : "bg-slate-200"}`} />

        {/* Step 3: Payment & Review */}
        <button
          onClick={() => {
            if (checkoutStep >= 2 && selectedAddress) setCheckoutStep(3);
          }}
          disabled={checkoutStep < 2 || !selectedAddress}
          className={`flex items-center gap-2 font-bold transition-colors ${
            checkoutStep === 3 ? "text-[#1E3A8A]" : "text-slate-400 cursor-not-allowed"
          }`}
        >
          <span
            className={`w-7 h-7 rounded-full flex items-center justify-center font-black ${
              checkoutStep === 3 ? "bg-[#1E3A8A] text-white shadow-xs" : "bg-slate-100 text-slate-400"
            }`}
          >
            3
          </span>
          <span>Payment & Review</span>
        </button>
      </div>

      {/* ════════ STEP 1: SHOPPING CART ════════ */}
      {checkoutStep === 1 && (
        <>
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Shopping Cart</h1>
              <p className="text-xs text-[#475569] mt-0.5">
                {cart.items.length} item{cart.items.length !== 1 ? "s" : ""} in your bag
              </p>
            </div>
            <button onClick={() => navigate("/")} className="text-xs font-semibold text-[#1E3A8A] hover:underline">
              ← Continue Shopping
            </button>
          </div>

          {cart.items.length === 0 ? (
            <div className="dash-card bg-white rounded-3xl p-16 text-center border border-[#E5E7EB] space-y-4 max-w-md mx-auto my-8">
              <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center text-2xl font-bold">
                🛒
              </div>
              <p className="text-[#0F172A] font-bold text-lg">Your cart is currently empty</p>
              <p className="text-[#475569] text-xs">
                Explore items from verified sellers and add products to start your order.
              </p>
              <button onClick={() => navigate("/")} className="px-6 py-3 rounded-2xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-bold text-xs transition-colors">
                Browse Store Catalog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              {/* Cart Items List */}
              <div className="lg:col-span-2 space-y-3">
                {cart.items.map((item) => {
                  const p = item.productId || item.product;
                  if (!p) return null;
                  const imgSrc = p.images?.[0] || p.imageUrl || "";
                  return (
                    <div
                      key={p._id}
                      className="dash-card bg-white rounded-2xl p-4 border border-slate-200/80 flex items-center gap-4 text-xs shadow-xs"
                    >
                      <img
                        src={imgSrc}
                        alt={p.name}
                        className="w-20 h-20 object-cover rounded-xl border border-slate-100 bg-slate-50 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0 space-y-1">
                        <h3 className="font-bold text-[#0F172A] text-sm truncate">{p.name}</h3>
                        <p className="text-[11px] text-[#475569]">
                          Seller: <span className="text-slate-800 font-medium">{p.sellerId?.name || "Verified Store"}</span>
                        </p>
                        <p className="text-sm font-extrabold text-[#0F172A]">
                          ₹{Number(p.price).toLocaleString("en-IN")}
                        </p>
                      </div>

                      {/* Quantity Controls */}
                      <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl p-1">
                        <button
                          onClick={() => handleUpdateQty(p._id, item.quantity - 1)}
                          className="w-7 h-7 rounded-lg bg-white text-slate-700 hover:bg-slate-200 transition-colors flex items-center justify-center font-bold"
                          disabled={item.quantity <= 1}
                        >
                          −
                        </button>
                        <span className="w-6 text-center font-bold text-slate-900 text-xs">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQty(p._id, item.quantity + 1)}
                          className="w-7 h-7 rounded-lg bg-white text-slate-700 hover:bg-slate-200 transition-colors flex items-center justify-center font-bold"
                        >
                          +
                        </button>
                      </div>

                      <div className="text-right pl-2">
                        <p className="font-extrabold text-[#0F172A] text-sm">
                          ₹{(p.price * item.quantity).toLocaleString("en-IN")}
                        </p>
                        <button
                          onClick={() => handleRemove(p._id)}
                          className="text-slate-400 hover:text-red-600 text-[11px] font-semibold transition-colors mt-1"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Order Summary Box */}
              <div className="lg:col-span-1 space-y-4 lg:sticky lg:top-24">
                <div className="dash-card bg-white rounded-2xl p-5 border border-slate-200/80 space-y-3 text-xs">
                  <h3 className="font-bold text-[#0F172A] text-sm">Apply Promo Coupon</h3>
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="PROMO10"
                      className="input-field text-xs uppercase"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                    />
                    <button type="submit" className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-bold text-xs">
                      Apply
                    </button>
                  </form>
                  {couponApplied && (
                    <p className="text-[11px] text-[#1E3A8A] font-bold bg-[#EEF4FF] p-2 rounded-lg border border-[#DBEAFE]">
                      ✓ 10% Discount Applied
                    </p>
                  )}
                </div>

                <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4 text-xs">
                  <h3 className="font-bold text-[#0F172A] text-sm pb-2 border-b border-slate-100">Order Summary</h3>
                  <div className="space-y-2.5 text-[#475569]">
                    <div className="flex justify-between">
                      <span>Cart Subtotal</span>
                      <span className="font-semibold text-[#0F172A]">₹{subtotal.toLocaleString("en-IN")}</span>
                    </div>
                    {couponApplied && (
                      <div className="flex justify-between text-[#1E3A8A] font-semibold">
                        <span>Promo Discount (10%)</span>
                        <span>-₹{discount.toLocaleString("en-IN")}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span>Shipping</span>
                      <span className="font-semibold text-[#1E3A8A]">Select in Step 2</span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-200 flex justify-between items-center text-sm">
                    <span className="font-bold text-[#0F172A]">Estimated Total</span>
                    <span className="text-xl font-extrabold text-[#0F172A]">
                      ₹{(subtotal - discount).toLocaleString("en-IN")}
                    </span>
                  </div>

                  <button
                    onClick={() => setCheckoutStep(2)}
                    className="w-full py-3.5 px-4 rounded-2xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-bold text-xs transition-all duration-200 shadow-[0_12px_24px_rgba(30,58,138,0.18)] hover:shadow-lg flex items-center justify-center gap-2"
                  >
                    Proceed to Shipping Address →
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* ════════ STEP 2: ADDRESS & SHIPPING ════════ */}
      {checkoutStep === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Select Delivery Address</h1>
                <p className="text-xs text-[#475569] mt-0.5">Where should we deliver your order?</p>
              </div>
              <button
                onClick={() => setShowAddAddressForm(!showAddAddressForm)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors"
              >
                {showAddAddressForm ? "Cancel New Address" : "+ Add New Address"}
              </button>
            </div>

            {/* Inline Add Address Form */}
            {showAddAddressForm && (
              <form onSubmit={handleSaveNewAddress} className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-3 text-xs animate-fade-in">
                <h3 className="font-bold text-[#0F172A] text-sm border-b border-slate-100 pb-2">Add New Delivery Location</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Tag / Label</label>
                    <input
                      type="text"
                      placeholder="Home, Office..."
                      className="input-field text-xs"
                      value={newAddr.title}
                      onChange={(e) => setNewAddr({ ...newAddr, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Country</label>
                    <input
                      type="text"
                      className="input-field text-xs"
                      value={newAddr.country}
                      onChange={(e) => setNewAddr({ ...newAddr, country: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Street Address</label>
                  <input
                    type="text"
                    placeholder="House No, Street Name, Area..."
                    className="input-field text-xs"
                    value={newAddr.street}
                    onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                    required
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">City</label>
                    <input
                      type="text"
                      className="input-field text-xs"
                      value={newAddr.city}
                      onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">State</label>
                    <input
                      type="text"
                      className="input-field text-xs"
                      value={newAddr.state}
                      onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">PIN / Zip Code</label>
                    <input
                      type="text"
                      className="input-field text-xs"
                      value={newAddr.zip}
                      onChange={(e) => setNewAddr({ ...newAddr, zip: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={savingAddr}
                  className="px-6 py-2.5 rounded-xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-bold text-xs"
                >
                  {savingAddr ? "Saving..." : "Save & Select Address"}
                </button>
              </form>
            )}

            {/* Saved Addresses List */}
            <div className="space-y-3">
              {addresses.map((addr, idx) => {
                const isSelected = selectedAddressIndex === idx;
                return (
                  <div
                    key={addr._id || idx}
                    onClick={() => setSelectedAddressIndex(idx)}
                    className={`dash-card bg-white rounded-2xl p-5 border cursor-pointer transition-all flex items-start gap-4 ${
                      isSelected
                        ? "border-[#1E3A8A] ring-2 ring-[#1E3A8A]/20 shadow-md"
                        : "border-slate-200/80 hover:border-slate-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="deliveryAddress"
                      checked={isSelected}
                      onChange={() => setSelectedAddressIndex(idx)}
                      className="mt-1 text-[#1E3A8A] focus:ring-[#1E3A8A]"
                    />
                    <div className="flex-1 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#0F172A] text-sm">
                          📍 {addr.title || "Delivery Location"}
                        </span>
                        {addr.isDefault && (
                          <span className="text-[9px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#EEF4FF] text-[#1E3A8A] border border-[#DBEAFE]">
                            Default Address
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-slate-900">{user?.name}</p>
                      <p className="text-slate-600">{addr.street}</p>
                      <p className="text-slate-600">{addr.city}, {addr.state} - {addr.zip}, {addr.country}</p>
                      <p className="text-slate-400 text-[11px]">Phone: {user?.phone || "+91 98765 43210"}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Shipping Method Options */}
            <div className="dash-card bg-white rounded-2xl p-5 border border-slate-200/80 space-y-3 text-xs">
              <h3 className="font-bold text-[#0F172A] text-sm">Shipping Options</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  onClick={() => setShippingMethod("standard")}
                  className={`p-4 rounded-xl border cursor-pointer flex items-center justify-between ${
                    shippingMethod === "standard"
                      ? "border-[#1E3A8A] bg-[#EEF4FF]/50 font-bold text-[#1E3A8A]"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <div>
                    <p className="font-bold">Standard Delivery</p>
                    <p className="text-[11px] text-slate-500 font-normal">Delivered in 2–4 business days</p>
                  </div>
                  <span className="font-extrabold text-[#1E3A8A]">FREE</span>
                </label>

                <label
                  onClick={() => setShippingMethod("express")}
                  className={`p-4 rounded-xl border cursor-pointer flex items-center justify-between ${
                    shippingMethod === "express"
                      ? "border-[#1E3A8A] bg-[#EEF4FF]/50 font-bold text-[#1E3A8A]"
                      : "border-slate-200 bg-white text-slate-700"
                  }`}
                >
                  <div>
                    <p className="font-bold">Express Delivery</p>
                    <p className="text-[11px] text-slate-500 font-normal">Guaranteed 24-hour dispatch</p>
                  </div>
                  <span className="font-extrabold text-[#1E3A8A]">₹99</span>
                </label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setCheckoutStep(1)}
                className="px-5 py-3.5 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs"
              >
                ← Back to Cart
              </button>
              <button
                onClick={() => {
                  if (!selectedAddress) {
                    alert("Please select a delivery address.");
                    return;
                  }
                  setCheckoutStep(3);
                }}
                className="flex-1 py-3.5 px-6 rounded-2xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-bold text-xs shadow-[0_12px_24px_rgba(30,58,138,0.18)]"
              >
                Confirm Address & Proceed to Payment →
              </button>
            </div>
          </div>

          {/* Sticky Summary Card */}
          <div className="lg:col-span-1 space-y-4 lg:sticky lg:top-24">
            <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4 text-xs">
              <h3 className="font-bold text-[#0F172A] text-sm pb-2 border-b border-slate-100">Order Summary</h3>
              <div className="space-y-2.5 text-[#475569]">
                <div className="flex justify-between">
                  <span>Items Subtotal</span>
                  <span className="font-semibold text-[#0F172A]">₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                {couponApplied && (
                  <div className="flex justify-between text-[#1E3A8A] font-semibold">
                    <span>Discount</span>
                    <span>-₹{discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping Fee</span>
                  <span className="font-semibold text-[#1E3A8A]">
                    {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-between items-center text-sm">
                <span className="font-bold text-[#0F172A]">Total Amount</span>
                <span className="text-xl font-extrabold text-[#0F172A]">
                  ₹{grandTotal.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ════════ STEP 3: PAYMENT & REVIEW ════════ */}
      {checkoutStep === 3 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">Payment & Final Review</h1>
              <p className="text-xs text-[#475569] mt-0.5">Review your shipping destination and complete order payment</p>
            </div>

            {/* Confirmed Delivery Destination Card */}
            <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-3 text-xs">
              <div className="flex justify-between items-center border-b border-slate-100 pb-2">
                <h3 className="font-bold text-[#0F172A] text-sm flex items-center gap-2">
                  <span>📍</span> Delivery Destination
                </h3>
                <button
                  onClick={() => setCheckoutStep(2)}
                  className="text-xs font-bold text-[#1E3A8A] hover:underline"
                >
                  Change Address
                </button>
              </div>

              {selectedAddress && (
                <div className="text-slate-700 space-y-1">
                  <p className="font-bold text-slate-900 text-sm">{user?.name} ({selectedAddress.title || "Address"})</p>
                  <p>{selectedAddress.street}</p>
                  <p>{selectedAddress.city}, {selectedAddress.state} - {selectedAddress.zip}, {selectedAddress.country}</p>
                  <p className="text-slate-400 text-[11px]">Contact: {user?.email} · {user?.phone || "+91 98765 43210"}</p>
                </div>
              )}
            </div>

            {/* Order Items Review Table */}
            <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-3 text-xs">
              <h3 className="font-bold text-[#0F172A] text-sm border-b border-slate-100 pb-2">Items to Ship ({cart.items.length})</h3>
              <div className="divide-y divide-slate-100">
                {cart.items.map((item) => {
                  const p = item.productId || item.product;
                  if (!p) return null;
                  const imgSrc = p.images?.[0] || p.imageUrl || "";
                  return (
                    <div key={p._id} className="py-3 flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <img src={imgSrc} alt="" className="w-12 h-12 object-cover rounded-lg border border-slate-100" />
                        <div>
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="text-[11px] text-slate-400">Qty: {item.quantity} × ₹{Number(p.price).toLocaleString("en-IN")}</p>
                        </div>
                      </div>
                      <span className="font-extrabold text-slate-900">₹{(p.price * item.quantity).toLocaleString("en-IN")}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Back Button */}
            <div className="pt-2">
              <button
                onClick={() => setCheckoutStep(2)}
                className="px-5 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs"
              >
                ← Back to Address Selection
              </button>
            </div>
          </div>

          {/* Sticky Payment Confirmation Box */}
          <div className="lg:col-span-1 space-y-4 lg:sticky lg:top-24">
            <div className="dash-card bg-white rounded-2xl p-6 border border-slate-200/80 space-y-4 text-xs">
              <h3 className="font-bold text-[#0F172A] text-sm pb-2 border-b border-slate-100">Final Order Total</h3>
              <div className="space-y-2.5 text-[#475569]">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-[#0F172A]">₹{subtotal.toLocaleString("en-IN")}</span>
                </div>
                {couponApplied && (
                  <div className="flex justify-between text-[#1E3A8A] font-semibold">
                    <span>Discount</span>
                    <span>-₹{discount.toLocaleString("en-IN")}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping ({shippingMethod === "express" ? "Express" : "Standard"})</span>
                  <span className="font-semibold text-[#1E3A8A]">
                    {shippingFee === 0 ? "FREE" : `₹${shippingFee}`}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex justify-between items-center text-sm">
                <span className="font-bold text-[#0F172A]">Amount Payable</span>
                <span className="text-xl font-extrabold text-[#0F172A]">
                  ₹{grandTotal.toLocaleString("en-IN")}
                </span>
              </div>

              <button
                onClick={handleRazorpayPayment}
                disabled={paying}
                className="w-full py-4 px-4 rounded-2xl bg-[#1E3A8A] hover:bg-[#1D4ED8] text-white font-bold text-xs transition-all duration-200 shadow-[0_12px_24px_rgba(30,58,138,0.18)] hover:shadow-lg disabled:opacity-40"
              >
                {paying ? "Opening Secure Payment..." : `Pay ₹${grandTotal.toLocaleString("en-IN")} with Razorpay`}
              </button>

              <p className="text-[10px] text-center text-slate-400">
                🔒 Protected by Razorpay 256-bit SSL encryption
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
