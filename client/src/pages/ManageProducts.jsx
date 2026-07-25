import { useEffect, useState } from "react";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  category: "",
  stock: "",
};

const ManageProducts = () => {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchMyProducts = async () => {
    const res = await api.get("/products", { params: { limit: 100 } });
    const mine =
      user.role === "admin"
        ? res.data.products
        : res.data.products.filter(
            (p) =>
              p.sellerId?._id === user._id || p.sellerId === user._id
          );
    setProducts(mine);
  };

  useEffect(() => {
    fetchMyProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const resetForm = () => {
    setForm(emptyForm);
    setImageFile(null);
    setEditingId(null);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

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
          setError("Please select an image");
          setSubmitting(false);
          return;
        }
        await api.post("/products", fd, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      resetForm();
      fetchMyProducts();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save product");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      stock: product.stock,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      fetchMyProducts();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete");
    }
  };

  return (
    <div className="page-container max-w-4xl animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">
            {editingId ? "Edit Product Details" : "Add Product to Inventory"}
          </h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {user.role === "admin" ? "Admin Oversight Management" : "Seller Product Creation & Editing"}
          </p>
        </div>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 mb-8 border border-slate-200 shadow-xs">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-4 py-3 rounded-xl mb-4 font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="product-name">
                Product Title
              </label>
              <input
                id="product-name"
                name="name"
                placeholder="e.g. Wireless Headphones"
                className="input-field"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="product-description">
                Description
              </label>
              <textarea
                id="product-description"
                name="description"
                placeholder="Describe product highlights..."
                className="input-field min-h-[80px]"
                value={form.description}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="product-price">
                Price (₹)
              </label>
              <input
                id="product-price"
                name="price"
                type="number"
                placeholder="999"
                className="input-field"
                value={form.price}
                onChange={handleChange}
                required
                min={0}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="product-stock">
                Stock Quantity
              </label>
              <input
                id="product-stock"
                name="stock"
                type="number"
                placeholder="50"
                className="input-field"
                value={form.stock}
                onChange={handleChange}
                required
                min={0}
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="product-category">
                Category
              </label>
              <input
                id="product-category"
                name="category"
                placeholder="e.g. Electronics, Fashion, Home"
                className="input-field"
                value={form.category}
                onChange={handleChange}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1" htmlFor="product-image">
                Product Image {editingId && "(Optional if keeping current image)"}
              </label>
              <input
                id="product-image"
                type="file"
                accept="image/*"
                className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                onChange={(e) => setImageFile(e.target.files[0])}
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="btn-primary text-sm font-semibold"
              disabled={submitting}
              id="btn-save-product"
            >
              {submitting ? "Saving..." : editingId ? "Update Product" : "Save & Publish"}
            </button>
            {editingId && (
              <button type="button" onClick={resetForm} className="btn-secondary text-sm">
                Cancel
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Product List */}
      <h2 className="text-xl font-bold text-slate-900 mb-4">Current Products Inventory</h2>
      {products.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 text-center border border-slate-200 shadow-xs">
          <p className="text-slate-500 text-sm">No products in inventory yet. Add your first item above.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {products.map((p) => {
            const imgSrc = p.images?.[0] || p.imageUrl || "";
            return (
              <div
                key={p._id}
                className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex items-center gap-4 animate-slide-up"
              >
                <img
                  src={imgSrc}
                  alt={p.name}
                  className="w-14 h-14 object-cover rounded-xl border border-slate-200 bg-slate-50"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-slate-900 truncate text-sm">
                    {p.name}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Category: {p.category} · Price: ₹{Number(p.price).toLocaleString("en-IN")} · Stock: {p.stock}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(p)}
                    className="btn-secondary !py-1.5 !px-3 text-xs"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(p._id)}
                    className="text-xs font-semibold text-red-600 hover:underline px-2"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ManageProducts;
