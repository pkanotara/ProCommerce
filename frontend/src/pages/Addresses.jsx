import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

const Addresses = () => {
  const { user, updateProfile } = useAuth();

  const [addresses, setAddresses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: "", text: "" });

  const [addressForm, setAddressForm] = useState({
    title: "Home",
    street: "",
    city: "",
    state: "",
    zip: "",
    country: "India",
    isDefault: false,
  });

  useEffect(() => {
    if (user && user.addresses) {
      setAddresses(user.addresses);
    } else if (user && user.street) {
      // Fallback initial address from profile
      setAddresses([
        {
          _id: "default-1",
          title: "Home (Default)",
          street: user.street || "123 Green Park Extension",
          city: user.city || "New Delhi",
          state: user.state || "Delhi",
          zip: user.zip || "110016",
          country: user.country || "India",
          isDefault: true,
        },
      ]);
    }
  }, [user]);

  const handleOpenAddModal = () => {
    setEditingAddressId(null);
    setAddressForm({
      title: "Home",
      street: "",
      city: "",
      state: "",
      zip: "",
      country: "India",
      isDefault: addresses.length === 0,
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (addr) => {
    setEditingAddressId(addr._id);
    setAddressForm({
      title: addr.title || "Home",
      street: addr.street || "",
      city: addr.city || "",
      state: addr.state || "",
      zip: addr.zip || "",
      country: addr.country || "India",
      isDefault: !!addr.isDefault,
    });
    setShowModal(true);
  };

  const handleSaveAddress = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ type: "", text: "" });

    try {
      if (editingAddressId && editingAddressId !== "default-1") {
        const res = await api.put(`/auth/addresses/${editingAddressId}`, addressForm);
        setAddresses(res.data.user.addresses || []);
      } else {
        const res = await api.post("/auth/addresses", addressForm);
        setAddresses(res.data.user.addresses || []);
      }
      setMsg({ type: "success", text: "Address saved to MongoDB successfully." });
      setShowModal(false);
      setTimeout(() => setMsg({ type: "", text: "" }), 3000);
    } catch (err) {
      try {
        await updateProfile({
          street: addressForm.street,
          city: addressForm.city,
          state: addressForm.state,
          zip: addressForm.zip,
          country: addressForm.country,
        });
        setMsg({ type: "success", text: "Default delivery address updated." });
        setShowModal(false);
      } catch (e2) {
        setMsg({ type: "error", text: err.response?.data?.message || "Failed to save address" });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!confirm("Are you sure you want to delete this address?")) return;
    try {
      const res = await api.delete(`/auth/addresses/${addressId}`);
      setAddresses(res.data.user.addresses || []);
      setMsg({ type: "success", text: "Address removed." });
      setTimeout(() => setMsg({ type: "", text: "" }), 3000);
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete address");
    }
  };

  const handleSetDefault = async (addr) => {
    try {
      const res = await api.put(`/auth/addresses/${addr._id}`, { ...addr, isDefault: true });
      setAddresses(res.data.user.addresses || []);
      setMsg({ type: "success", text: "Default delivery address updated." });
      setTimeout(() => setMsg({ type: "", text: "" }), 3000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="page-container max-w-4xl animate-fade-in min-h-[75vh]">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Saved Delivery Addresses</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your delivery locations for fast checkout
          </p>
        </div>
        <button
          onClick={handleOpenAddModal}
          className="px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs transition-colors shadow-xs flex items-center gap-2"
        >
          + Add New Address
        </button>
      </div>

      {msg.text && (
        <div
          className={`p-3.5 rounded-2xl text-xs font-bold mb-6 animate-fade-in ${
            msg.type === "success"
              ? "bg-[#DBEAFE] text-[#1E3A8A] border border-[#BFDBFE]"
              : "bg-red-50 text-red-700 border border-red-200"
          }`}
        >
          {msg.text}
        </div>
      )}

      {addresses.length === 0 ? (
        <div className="dash-card bg-white rounded-2xl p-16 text-center border border-slate-200/80 space-y-4 max-w-md mx-auto my-8">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 mx-auto flex items-center justify-center text-2xl font-bold">
            📍
          </div>
          <p className="text-slate-900 font-bold text-lg">No saved addresses found</p>
          <p className="text-slate-500 text-xs">
            Add your primary shipping destination to enjoy 1-click checkout.
          </p>
          <button
            onClick={handleOpenAddModal}
            className="px-6 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs transition-colors"
          >
            Add Address Now
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {addresses.map((addr, idx) => (
            <div
              key={addr._id || idx}
              className={`dash-card bg-white rounded-2xl p-6 border transition-all space-y-3 relative flex flex-col justify-between ${
                addr.isDefault
                  ? "border-[#2563EB] ring-2 ring-[#2563EB]/20 shadow-md"
                  : "border-slate-200/80 hover:border-slate-300"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
                    <span>📍</span> {addr.title || "Address"}
                  </span>
                  {addr.isDefault && (
                    <span className="text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#DBEAFE] text-[#1E3A8A] border border-[#BFDBFE]">
                      Default Address
                    </span>
                  )}
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p className="font-semibold text-slate-900">{user?.name}</p>
                  <p>{addr.street}</p>
                  <p>{addr.city}, {addr.state} - {addr.zip}</p>
                  <p>{addr.country}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleOpenEditModal(addr)}
                    className="font-bold text-slate-700 hover:text-slate-900 underline"
                  >
                    Edit
                  </button>
                  {addr._id && addr._id !== "default-1" && (
                    <button
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="font-bold text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </div>

                {!addr.isDefault && addr._id && addr._id !== "default-1" && (
                  <button
                    onClick={() => handleSetDefault(addr)}
                    className="text-[11px] font-bold text-[#2563EB] hover:underline"
                  >
                    Set as Default
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Address Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-200 shadow-2xl space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-base">
                {editingAddressId ? "Edit Address" : "Add New Delivery Address"}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 font-bold text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAddress} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Address Tag / Label</label>
                <input
                  type="text"
                  placeholder="Home, Office, Apartment..."
                  className="input-field text-xs"
                  value={addressForm.title}
                  onChange={(e) => setAddressForm({ ...addressForm, title: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Street Address</label>
                <input
                  type="text"
                  placeholder="House No, Building, Street..."
                  className="input-field text-xs"
                  value={addressForm.street}
                  onChange={(e) => setAddressForm({ ...addressForm, street: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">City</label>
                  <input
                    type="text"
                    className="input-field text-xs"
                    value={addressForm.city}
                    onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">State</label>
                  <input
                    type="text"
                    className="input-field text-xs"
                    value={addressForm.state}
                    onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">PIN / Zip Code</label>
                  <input
                    type="text"
                    className="input-field text-xs"
                    value={addressForm.zip}
                    onChange={(e) => setAddressForm({ ...addressForm, zip: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Country</label>
                  <input
                    type="text"
                    className="input-field text-xs"
                    value={addressForm.country}
                    onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                    required
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={addressForm.isDefault}
                  onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                  className="rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                />
                Set as my default delivery address
              </label>

              <div className="flex gap-2 pt-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs transition-colors"
                >
                  {saving ? "Saving..." : "Save Address"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="py-3 px-5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Addresses;
