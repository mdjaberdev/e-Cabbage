import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Package, Pencil, Plus, Search, Star, Trash2, X } from "lucide-react";
import {
  addProduct,
  deleteProduct,
  getProducts,
  initDashboardStorage,
  updateProduct,
} from "../../../utils/dashboardStorage";

const EMPTY_FORM = {
  title: "",
  price: "",
  discountPercentage: "",
  stock: "",
  thumbnail: "",
};

const STOCK_FILTERS = [
  { key: "all", label: "All" },
  { key: "in_stock", label: "In Stock" },
  { key: "low_stock", label: "Low Stock (less than 10)" },
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value || 0));

const isBase64Url = (value) =>
  typeof value === "string" && value.trim().toLowerCase().startsWith("data:");

export default function Products() {
  const outletContext = useOutletContext() || {};
  const isDark =
    outletContext.isDark ??
    (() => {
      try {
        return localStorage.getItem("cabbage_dashboard_theme") === "dark";
      } catch {
        return false;
      }
    })();

  const [products, setProducts] = useState(() => getProducts());
  const [searchQuery, setSearchQuery] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    let active = true;

    const syncFromStorage = () => {
      if (!active) return;
      setProducts(getProducts());
    };

    initDashboardStorage().then(() => {
      syncFromStorage();
    });

    window.addEventListener("cabbage:storage-updated", syncFromStorage);
    return () => {
      active = false;
      window.removeEventListener("cabbage:storage-updated", syncFromStorage);
    };
  }, [outletContext.refreshKey]);

  useEffect(() => {
    if (!isModalOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsModalOpen(false);
        setEditingId(null);
        setForm(EMPTY_FORM);
        setFormError("");
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesTitle = (product.title || "").toLowerCase().includes(query);
      const stock = Number(product.stock ?? 0);
      if (stockFilter === "in_stock") return matchesTitle && stock > 0;
      if (stockFilter === "low_stock") return matchesTitle && stock < 10;
      return matchesTitle;
    });
  }, [products, searchQuery, stockFilter]);

  const syncStorageState = () => {
    setProducts(getProducts());
    window.dispatchEvent(new Event("cabbage:storage-updated"));
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setForm({
      title: product.title ?? "",
      price: String(product.price ?? ""),
      discountPercentage: String(product.discountPercentage ?? 0),
      stock: String(product.stock ?? 0),
      thumbnail: product.thumbnail ?? "",
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const title = form.title.trim();
    const price = Number(form.price);
    const discountPercentage = Number(form.discountPercentage || 0);
    const stock = Number(form.stock);
    const thumbnail = form.thumbnail.trim();

    if (!title) {
      setFormError("Product title is required.");
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      setFormError("Enter a valid non-negative price.");
      return;
    }
    if (
      !Number.isFinite(discountPercentage) ||
      discountPercentage < 0 ||
      discountPercentage > 100
    ) {
      setFormError("Discount must be between 0 and 100.");
      return;
    }
    if (!Number.isFinite(stock) || stock < 0) {
      setFormError("Enter a valid non-negative stock quantity.");
      return;
    }
    if (thumbnail && isBase64Url(thumbnail)) {
      setFormError("Base64 image data is not allowed. Use an image URL.");
      return;
    }

    const payload = {
      title,
      price: Number(price.toFixed(2)),
      discountPercentage: Number(discountPercentage.toFixed(2)),
      stock: Math.floor(stock),
      thumbnail,
    };

    if (editingId !== null) {
      updateProduct(editingId, payload);
    } else {
      addProduct({
        ...payload,
        category: "groceries",
        rating: 4.5,
      });
    }

    syncStorageState();
    closeModal();
  };

  const handleDelete = (id) => {
    deleteProduct(id);
    syncStorageState();
  };

  const cardSurface = isDark
    ? "border-slate-800/90 bg-slate-900/95 text-slate-100"
    : "border-slate-200/90 bg-white text-slate-900";
  const inputSurface = isDark
    ? "border-slate-700/90 bg-slate-800/90 text-slate-100 placeholder:text-slate-500"
    : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400";
  const mutedText = isDark ? "text-slate-400" : "text-slate-500";
  const dividerColor = isDark ? "border-slate-800/90" : "border-slate-100";

  const previewThumbnail =
    form.thumbnail.trim() && !isBase64Url(form.thumbnail.trim())
      ? form.thumbnail.trim()
      : "";

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div
        className={`flex flex-col gap-3 rounded-2xl border p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between ${cardSurface}`}
      >
        <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1 sm:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products by title..."
              className={`w-full rounded-xl border py-2 pl-9 pr-8 text-sm outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 ${inputSurface}`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div
            className={`inline-flex flex-wrap gap-1 rounded-xl border p-1 ${
              isDark
                ? "border-slate-800 bg-slate-950/80"
                : "border-slate-200/80 bg-slate-50"
            }`}
          >
            {STOCK_FILTERS.map(({ key, label }) => {
              const active = stockFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStockFilter(key)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? "bg-emerald-600 text-white shadow-2xs"
                      : isDark
                        ? "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"
                        : "text-slate-600 hover:bg-white hover:text-slate-900"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700 active:scale-[0.99]"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Responsive Products Table */}
      <div
        className={`overflow-hidden rounded-2xl border shadow-xs ${cardSurface}`}
      >
        <div
          className={`flex items-center justify-between gap-3 border-b px-5 py-4 ${dividerColor}`}
        >
          <div>
            <h2 className="text-sm font-semibold">Products Catalog</h2>
            <p className={`text-xs ${mutedText}`}>
              Manage pricing, discounts, thumbnails, and inventory stock
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
              isDark
                ? "bg-slate-800 text-slate-300"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {filteredProducts.length} of {products.length} items
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr
                className={`border-b text-[11px] font-semibold uppercase tracking-wider ${dividerColor} ${mutedText} ${
                  isDark ? "bg-slate-950/40" : "bg-slate-50/70"
                }`}
              >
                <th className="px-5 py-3">Product</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Discount</th>
                <th className="px-5 py-3">Stock</th>
                <th className="px-5 py-3">Rating</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${dividerColor}`}>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-14 text-center">
                    <div className="mx-auto flex max-w-xs flex-col items-center gap-2">
                      <span
                        className={`flex h-11 w-11 items-center justify-center rounded-full ${
                          isDark
                            ? "bg-slate-800 text-slate-400"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <Package className="h-5 w-5" />
                      </span>
                      <p className="text-sm font-semibold">
                        No products match your filter
                      </p>
                      <p className={`text-xs ${mutedText}`}>
                        Try clearing your search query or switching the stock
                        filter.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const stock = Number(product.stock ?? 0);
                  const isLowStock = stock < 10;
                  const discount = Number(product.discountPercentage || 0);

                  return (
                    <tr
                      key={product.id}
                      className={`transition-colors ${
                        isDark
                          ? "hover:bg-slate-800/50"
                          : "hover:bg-slate-50/80"
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          {product.thumbnail ? (
                            <img
                              src={product.thumbnail}
                              alt={product.title}
                              className={`h-11 w-11 shrink-0 rounded-xl border object-cover ${
                                isDark
                                  ? "border-slate-700 bg-slate-800"
                                  : "border-slate-200 bg-slate-100"
                              }`}
                            />
                          ) : (
                            <span
                              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${
                                isDark
                                  ? "border-slate-700 bg-slate-800"
                                  : "border-slate-200 bg-slate-100"
                              }`}
                            >
                              <Package className="h-5 w-5 text-slate-400" />
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-medium leading-snug">
                              {product.title}
                            </p>
                            <p className={`text-xs ${mutedText}`}>
                              {product.category || "groceries"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold tabular-nums">
                        {formatCurrency(product.price)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        {discount > 0 ? (
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                              isDark
                                ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
                                : "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
                            }`}
                          >
                            {discount.toFixed(1)}% off
                          </span>
                        ) : (
                          <span className={`text-xs ${mutedText}`}>0.0%</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold tabular-nums ring-1 ring-inset ${
                            stock === 0
                              ? isDark
                                ? "bg-rose-500/15 text-rose-300 ring-rose-500/30"
                                : "bg-rose-50 text-rose-700 ring-rose-600/20"
                              : isLowStock
                                ? isDark
                                  ? "bg-amber-500/15 text-amber-300 ring-amber-500/30"
                                  : "bg-amber-50 text-amber-700 ring-amber-600/20"
                                : isDark
                                  ? "bg-slate-800 text-slate-200 ring-slate-700"
                                  : "bg-slate-100 text-slate-700 ring-slate-200"
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-current"
                          />
                          {stock === 0 ? "Out (0)" : `${stock} in stock`}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold tabular-nums">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {Number(product.rating ?? 0).toFixed(2)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className={`rounded-xl p-2 transition-colors ${
                              isDark
                                ? "text-slate-300 hover:bg-slate-800 hover:text-emerald-400"
                                : "text-slate-600 hover:bg-slate-100 hover:text-emerald-600"
                            }`}
                            aria-label={`Edit ${product.title}`}
                            title="Edit product"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product.id)}
                            className={`rounded-xl p-2 transition-colors ${
                              isDark
                                ? "text-slate-300 hover:bg-rose-500/15 hover:text-rose-400"
                                : "text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                            }`}
                            aria-label={`Delete ${product.title}`}
                            title="Delete product"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={closeModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg rounded-2xl border p-6 shadow-2xl ${cardSurface}`}
          >
            <div
              className={`mb-5 flex items-center justify-between border-b pb-4 ${dividerColor}`}
            >
              <div>
                <h3 className="text-base font-bold tracking-tight">
                  {editingId !== null ? "Edit Product" : "Add New Product"}
                </h3>
                <p className={`text-xs ${mutedText}`}>
                  {editingId !== null
                    ? "Update catalog details and sync with storefront"
                    : "Create a new grocery item in local storage"}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className={`rounded-xl p-1.5 transition-colors ${
                  isDark
                    ? "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {formError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500">
                  {formError}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Product Title
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Organic Green Cabbage"
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 ${inputSurface}`}
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    placeholder="0.00"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 ${inputSurface}`}
                    required
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={form.discountPercentage}
                    onChange={(e) =>
                      setForm({ ...form, discountPercentage: e.target.value })
                    }
                    placeholder="0"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 ${inputSurface}`}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Stock Qty
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                    placeholder="0"
                    className={`w-full rounded-xl border px-3.5 py-2.5 text-sm tabular-nums outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 ${inputSurface}`}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Thumbnail URL
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="url"
                    value={form.thumbnail}
                    onChange={(e) =>
                      setForm({ ...form, thumbnail: e.target.value })
                    }
                    placeholder="https://example.com/image.jpg"
                    className={`min-w-0 flex-1 rounded-xl border px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 ${inputSurface}`}
                  />
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border ${
                      isDark
                        ? "border-slate-700 bg-slate-800"
                        : "border-slate-200 bg-slate-50"
                    }`}
                  >
                    {previewThumbnail ? (
                      <img
                        src={previewThumbnail}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Package className="h-4 w-4 text-slate-400" />
                    )}
                  </div>
                </div>
              </div>

              <div
                className={`mt-6 flex items-center justify-end gap-2.5 border-t pt-4 ${dividerColor}`}
              >
                <button
                  type="button"
                  onClick={closeModal}
                  className={`rounded-xl border px-4 py-2 text-sm font-medium transition-colors ${
                    isDark
                      ? "border-slate-700 text-slate-300 hover:bg-slate-800"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
                >
                  {editingId !== null ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
