import React, { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ChevronRight,
  Heart,
  Home,
  Lock,
  LogOut,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  User,
  X,
} from "lucide-react";
import Container from "../common/Container";
import Button from "../common/Button";
import { useWishlist } from "../../hooks/useWishlist";
import { useCart } from "../../hooks/useCart";
import {
  getOrders,
  getProducts,
  initDashboardStorage,
  updateOrder,
} from "../../utils/dashboardStorage";
import {
  changeUserPassword,
  getCurrentUser,
  logoutUser,
  saveUserAddresses,
  updateUserProfile,
} from "../../utils/userAuth";

const NAV_TABS = [
  { id: "orders", label: "Orders", icon: Package },
  { id: "favorites", label: "Favorites", icon: Heart },
  { id: "personal", label: "Personal data", icon: User },
  { id: "password", label: "Change password", icon: Lock },
  { id: "addresses", label: "Addresses", icon: Home },
];

const STATUS_COLORS = {
  Delivered: "text-emerald-600",
  Shipped: "text-amber-600",
  Processing: "text-indigo-600",
  Pending: "text-amber-600",
  Cancelled: "text-rose-600",
};

const formatDate = (value) => {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return String(value);
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const Profile = () => {
  const navigate = useNavigate();
  const { wishlistItems, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const [user, setUser] = useState(() => getCurrentUser());
  const [activeTab, setActiveTab] = useState("orders");

  // Orders & products state
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Personal data state
  const [personalForm, setPersonalForm] = useState(() => ({
    firstName: user?.firstName || "",
    lastName: user?.lastName || "",
    email: user?.email || "",
    phone: user?.phone || "",
    address: user?.address || "",
  }));
  const [personalMsg, setPersonalMsg] = useState({ type: "", text: "" });

  // Change password state
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordMsg, setPasswordMsg] = useState({ type: "", text: "" });

  // Addresses state
  const [newAddress, setNewAddress] = useState({
    label: "Home",
    street: "",
    city: "",
    postalCode: "",
    phone: user?.phone || "",
  });
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressMsg, setAddressMsg] = useState({ type: "", text: "" });

  useEffect(() => {
    let active = true;
    initDashboardStorage()
      .then(() => {
        if (!active) return;
        setOrders(getOrders());
        setProducts(getProducts());
      })
      .catch(() => {
        if (!active) return;
        setOrders(getOrders());
        setProducts(getProducts());
      });
    return () => {
      active = false;
    };
  }, []);

  const productImageMap = useMemo(() => {
    const map = new Map();
    products.forEach((prod) => {
      const img =
        prod.thumbnail ||
        (Array.isArray(prod.images) ? prod.images[0] : "") ||
        "";
      if (img) map.set(String(prod.id), img);
    });
    return map;
  }, [products]);

  const userOrders = useMemo(() => {
    if (!user?.email) return [];
    const targetEmail = user.email.trim().toLowerCase();
    return orders
      .filter((ord) => (ord.customerEmail || "").toLowerCase() === targetEmail)
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [orders, user]);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    logoutUser();
    navigate("/login", { replace: true });
  };

  const handleCancelOrder = (orderId) => {
    updateOrder(orderId, { status: "Cancelled" });
    setOrders(getOrders());
    if (selectedOrder?.id === orderId) {
      setSelectedOrder((prev) => (prev ? { ...prev, status: "Cancelled" } : null));
    }
  };

  const handlePersonalSubmit = (e) => {
    e.preventDefault();
    setPersonalMsg({ type: "", text: "" });

    const result = updateUserProfile(personalForm);
    if (!result.ok) {
      setPersonalMsg({ type: "error", text: result.error });
      return;
    }

    setUser(result.user);
    setPersonalMsg({ type: "success", text: "Personal data updated successfully." });
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    setPasswordMsg({ type: "", text: "" });

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordMsg({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    const result = changeUserPassword({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
    });

    if (!result.ok) {
      setPasswordMsg({ type: "error", text: result.error });
      return;
    }

    setPasswordForm({
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    });
    setPasswordMsg({
      type: "success",
      text: "Password updated successfully.",
    });
  };

  const addresses = Array.isArray(user.addresses) ? user.addresses : [];

  const handleAddAddress = (e) => {
    e.preventDefault();
    setAddressMsg({ type: "", text: "" });

    if (!newAddress.street.trim() || !newAddress.city.trim()) {
      setAddressMsg({
        type: "error",
        text: "Street address and city are required.",
      });
      return;
    }

    const created = {
      id: `addr-${Date.now()}`,
      label: newAddress.label.trim() || "Address",
      street: newAddress.street.trim(),
      city: newAddress.city.trim(),
      postalCode: newAddress.postalCode.trim(),
      phone: newAddress.phone.trim() || user.phone || "",
      isDefault: addresses.length === 0,
    };

    const result = saveUserAddresses([...addresses, created]);
    if (!result.ok) {
      setAddressMsg({ type: "error", text: result.error });
      return;
    }

    setUser(result.user);
    setNewAddress({
      label: "Home",
      street: "",
      city: "",
      postalCode: "",
      phone: user.phone || "",
    });
    setShowAddressForm(false);
    setAddressMsg({ type: "success", text: "Address added." });
  };

  const handleDeleteAddress = (id) => {
    const remaining = addresses.filter((item) => item.id !== id);
    if (remaining.length > 0 && !remaining.some((item) => item.isDefault)) {
      remaining[0] = { ...remaining[0], isDefault: true };
    }
    const result = saveUserAddresses(remaining);
    if (result.ok) setUser(result.user);
  };

  const handleSetDefaultAddress = (id) => {
    const next = addresses.map((item) => ({
      ...item,
      isDefault: item.id === id,
    }));
    const result = saveUserAddresses(next);
    if (result.ok) setUser(result.user);
  };

  return (
    <section className="min-h-[80vh] bg-[#F7F7F7] py-10 md:py-16">
      <Container>
        <h1 className="text-2xl sm:text-3xl font-bold text-Primary font-Inter mb-6 md:mb-8">
          My account
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sidebar */}
          <aside className="lg:col-span-4 rounded-xl bg-white border border-gray-200/80 shadow-xs overflow-hidden">
            <div className="px-6 py-5 border-b border-gray-100">
              <p className="text-base font-bold text-Primary font-Inter">
                Welcome, {user.firstName} {user.lastName}
              </p>
              <p className="text-xs text-[#546375] font-Nunito mt-0.5 truncate">
                {user.email}
              </p>
            </div>

            <nav aria-label="Account navigation" className="divide-y divide-gray-100">
              {NAV_TABS.map(({ id, label, icon }) => {
                const Icon = icon;
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setActiveTab(id);
                      setSelectedOrder(null);
                    }}
                    className={`w-full flex items-center justify-between px-6 py-4 text-left text-sm font-Nunito transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#F3F1ED] font-bold text-Primary"
                        : "text-[#4A5568] hover:bg-gray-50 font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-3.5">
                      <Icon className="h-4 w-4 shrink-0 text-[#546375]" />
                      <span>{label}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 text-gray-400" />
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-between px-6 py-4 text-left text-sm font-Nunito font-medium text-[#4A5568] hover:bg-rose-50 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-3.5">
                  <LogOut className="h-4 w-4 shrink-0" />
                  <span>Sign out</span>
                </span>
                <ChevronRight className="h-4 w-4 text-gray-400" />
              </button>
            </nav>
          </aside>

          {/* Right Content Panel */}
          <div className="lg:col-span-8 rounded-xl bg-white border border-gray-200/80 shadow-xs p-6 sm:p-8">
            {/* ORDERS TAB */}
            {activeTab === "orders" && (
              <div>
                <h2 className="text-xl font-bold text-Primary font-Inter mb-5">
                  Orders
                </h2>

                {userOrders.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-gray-200 py-12 px-4 text-center">
                    <ShoppingBag className="mx-auto h-10 w-10 text-gray-300 mb-3" />
                    <p className="text-base font-semibold text-Primary font-Inter">
                      No orders yet
                    </p>
                    <p className="text-sm text-[#546375] font-Nunito mt-1 mb-5">
                      Orders placed with {user.email} will appear here.
                    </p>
                    <Link
                      to="/shop"
                      className="inline-block bg-[#80B500] hover:bg-[#6e9c00] text-white text-sm font-semibold px-6 py-2.5 rounded-md transition-colors font-Nunito"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userOrders.map((order) => {
                      const items = Array.isArray(order.items) ? order.items : [];
                      const canCancel =
                        order.status === "Pending" ||
                        order.status === "Processing";

                      return (
                        <div
                          key={order.id}
                          className="rounded-lg border border-gray-200 p-5 transition-shadow hover:shadow-xs"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                            <div className="flex flex-wrap items-center gap-3">
                              {items.slice(0, 4).map((item, idx) => {
                                const imgSrc =
                                  item.productImg ||
                                  item.thumbnail ||
                                  productImageMap.get(String(item.productId)) ||
                                  "";
                                return imgSrc ? (
                                  <img
                                    key={`${order.id}-${idx}`}
                                    src={imgSrc}
                                    alt={item.title || "Product"}
                                    className="h-16 w-14 rounded-md object-cover border border-gray-100 bg-gray-50"
                                  />
                                ) : (
                                  <div
                                    key={`${order.id}-${idx}`}
                                    className="flex h-16 w-14 items-center justify-center rounded-md border border-gray-200 bg-gray-50 text-gray-400"
                                  >
                                    <Package className="h-5 w-5" />
                                  </div>
                                );
                              })}
                              {items.length > 4 && (
                                <span className="text-xs font-semibold text-[#546375] font-Nunito">
                                  +{items.length - 4} more
                                </span>
                              )}
                            </div>

                            <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(order)}
                                className="border border-gray-800 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gray-800 hover:bg-gray-800 hover:text-white transition-colors cursor-pointer"
                              >
                                View Order
                              </button>

                              {order.status === "Shipped" && (
                                <Link
                                  to="/track-order"
                                  className="text-xs font-semibold text-Primary hover:text-[#80B500] underline font-Nunito"
                                >
                                  Track order
                                </Link>
                              )}

                              {canCancel && (
                                <button
                                  type="button"
                                  onClick={() => handleCancelOrder(order.id)}
                                  className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer font-Nunito"
                                >
                                  Cancel order
                                </button>
                              )}
                            </div>
                          </div>

                          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-gray-100 text-xs font-Nunito">
                            <div>
                              <p className="text-gray-400 font-medium">
                                Order number
                              </p>
                              <p className="mt-0.5 font-bold text-Primary">
                                {order.id}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 font-medium">
                                Order date
                              </p>
                              <p className="mt-0.5 font-semibold text-gray-700">
                                {formatDate(order.createdAt)}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 font-medium">Total</p>
                              <p className="mt-0.5 font-bold text-Primary">
                                ${Number(order.total || 0).toFixed(2)}
                              </p>
                            </div>
                            <div>
                              <p className="text-gray-400 font-medium">Status</p>
                              <p
                                className={`mt-0.5 font-bold ${
                                  STATUS_COLORS[order.status] || "text-gray-700"
                                }`}
                              >
                                {order.status}
                              </p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* FAVORITES TAB */}
            {activeTab === "favorites" && (
              <div>
                <h2 className="text-xl font-bold text-Primary font-Inter mb-5">
                  Favorites ({wishlistItems.length})
                </h2>

                {wishlistItems.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-gray-200 py-12 px-4 text-center">
                    <Heart className="mx-auto h-10 w-10 text-gray-300 mb-3" />
                    <p className="text-base font-semibold text-Primary font-Inter">
                      No favorites saved yet
                    </p>
                    <p className="text-sm text-[#546375] font-Nunito mt-1 mb-5">
                      Save your favorite items while browsing the store.
                    </p>
                    <Link
                      to="/shop"
                      className="inline-block bg-[#80B500] hover:bg-[#6e9c00] text-white text-sm font-semibold px-6 py-2.5 rounded-md transition-colors font-Nunito"
                    >
                      Explore Products
                    </Link>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-100">
                    {wishlistItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-4"
                      >
                        <div className="flex items-center gap-4">
                          <img
                            src={item.productImg || item.thumbnail}
                            alt={item.productTitle || item.title}
                            className="h-16 w-16 rounded-lg object-cover border border-gray-100 bg-gray-50"
                          />
                          <div>
                            <Link
                              to={`/product/${item.id}`}
                              className="font-bold text-Primary hover:text-[#80B500] font-Inter text-sm sm:text-base"
                            >
                              {item.productTitle || item.title}
                            </Link>
                            <p className="text-sm font-semibold text-[#80B500] font-Nunito mt-0.5">
                              {item.productPrice || `$${item.price}`}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => addToCart(item)}
                            className="bg-[#80B500] hover:bg-[#6e9c00] text-white text-xs font-bold px-4 py-2 rounded-md transition-colors cursor-pointer font-Nunito"
                          >
                            Add to Cart
                          </button>
                          <button
                            type="button"
                            onClick={() => removeFromWishlist(item.id)}
                            aria-label="Remove favorite"
                            className="p-2 rounded-md border border-gray-200 text-gray-500 hover:text-rose-600 hover:border-rose-200 transition-colors cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* PERSONAL DATA TAB */}
            {activeTab === "personal" && (
              <div>
                <h2 className="text-xl font-bold text-Primary font-Inter mb-5">
                  Personal data
                </h2>

                <form onSubmit={handlePersonalSubmit} className="space-y-4">
                  {personalMsg.text && (
                    <p
                      role="status"
                      className={`rounded-md border px-3 py-2 text-sm font-Nunito ${
                        personalMsg.type === "error"
                          ? "border-red-200 bg-red-50 text-red-600"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {personalMsg.text}
                    </p>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-[#546375] font-Nunito mb-1.5">
                        First Name
                      </label>
                      <input
                        type="text"
                        required
                        value={personalForm.firstName}
                        onChange={(e) =>
                          setPersonalForm((p) => ({
                            ...p,
                            firstName: e.target.value,
                          }))
                        }
                        className="w-full rounded-md border border-[#C2C5E1] px-3 py-3 text-Primary text-sm font-Nunito outline-0 focus:border-[#80B500]"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#546375] font-Nunito mb-1.5">
                        Last Name
                      </label>
                      <input
                        type="text"
                        required
                        value={personalForm.lastName}
                        onChange={(e) =>
                          setPersonalForm((p) => ({
                            ...p,
                            lastName: e.target.value,
                          }))
                        }
                        className="w-full rounded-md border border-[#C2C5E1] px-3 py-3 text-Primary text-sm font-Nunito outline-0 focus:border-[#80B500]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-[#546375] font-Nunito mb-1.5">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={personalForm.email}
                        onChange={(e) =>
                          setPersonalForm((p) => ({
                            ...p,
                            email: e.target.value,
                          }))
                        }
                        className="w-full rounded-md border border-[#C2C5E1] px-3 py-3 text-Primary text-sm font-Nunito outline-0 focus:border-[#80B500]"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-[#546375] font-Nunito mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="text"
                        required
                        value={personalForm.phone}
                        onChange={(e) =>
                          setPersonalForm((p) => ({
                            ...p,
                            phone: e.target.value,
                          }))
                        }
                        className="w-full rounded-md border border-[#C2C5E1] px-3 py-3 text-Primary text-sm font-Nunito outline-0 focus:border-[#80B500]"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <Button type="submit" btnTxt="Save Changes" />
                  </div>
                </form>
              </div>
            )}

            {/* CHANGE PASSWORD TAB */}
            {activeTab === "password" && (
              <div>
                <h2 className="text-xl font-bold text-Primary font-Inter mb-5">
                  Change password
                </h2>

                <form
                  onSubmit={handlePasswordSubmit}
                  className="max-w-md space-y-4"
                >
                  {passwordMsg.text && (
                    <p
                      role="status"
                      className={`rounded-md border px-3 py-2 text-sm font-Nunito ${
                        passwordMsg.type === "error"
                          ? "border-red-200 bg-red-50 text-red-600"
                          : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {passwordMsg.text}
                    </p>
                  )}

                  <div>
                    <label className="block text-sm font-semibold text-[#546375] font-Nunito mb-1.5">
                      Current Password
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordForm.currentPassword}
                      onChange={(e) =>
                        setPasswordForm((p) => ({
                          ...p,
                          currentPassword: e.target.value,
                        }))
                      }
                      className="w-full rounded-md border border-[#C2C5E1] px-3 py-3 text-Primary text-sm font-Nunito outline-0 focus:border-[#80B500]"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#546375] font-Nunito mb-1.5">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordForm.newPassword}
                      onChange={(e) =>
                        setPasswordForm((p) => ({
                          ...p,
                          newPassword: e.target.value,
                        }))
                      }
                      className="w-full rounded-md border border-[#C2C5E1] px-3 py-3 text-Primary text-sm font-Nunito outline-0 focus:border-[#80B500]"
                    />
                    <p className="text-xs text-[#546375] font-Nunito mt-1">
                      Password must contain (@, letter, number)
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-[#546375] font-Nunito mb-1.5">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      required
                      value={passwordForm.confirmPassword}
                      onChange={(e) =>
                        setPasswordForm((p) => ({
                          ...p,
                          confirmPassword: e.target.value,
                        }))
                      }
                      className="w-full rounded-md border border-[#C2C5E1] px-3 py-3 text-Primary text-sm font-Nunito outline-0 focus:border-[#80B500]"
                    />
                  </div>

                  <div className="pt-2">
                    <Button type="submit" btnTxt="Update Password" />
                  </div>
                </form>
              </div>
            )}

            {/* ADDRESSES TAB */}
            {activeTab === "addresses" && (
              <div>
                <div className="flex items-center justify-between gap-3 mb-5">
                  <h2 className="text-xl font-bold text-Primary font-Inter">
                    Addresses
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddressForm((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#80B500] hover:bg-[#6e9c00] px-4 py-2 text-xs font-bold text-white transition-colors cursor-pointer font-Nunito"
                  >
                    <Plus className="h-4 w-4" />
                    {showAddressForm ? "Close" : "Add Address"}
                  </button>
                </div>

                {addressMsg.text && (
                  <p
                    role="status"
                    className={`mb-4 rounded-md border px-3 py-2 text-sm font-Nunito ${
                      addressMsg.type === "error"
                        ? "border-red-200 bg-red-50 text-red-600"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700"
                    }`}
                  >
                    {addressMsg.text}
                  </p>
                )}

                {showAddressForm && (
                  <form
                    onSubmit={handleAddAddress}
                    className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-3"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Label (e.g. Home, Office)"
                        value={newAddress.label}
                        onChange={(e) =>
                          setNewAddress((p) => ({ ...p, label: e.target.value }))
                        }
                        className="w-full rounded-md border border-[#C2C5E1] bg-white px-3 py-2.5 text-sm font-Nunito outline-0 focus:border-[#80B500]"
                      />
                      <input
                        type="text"
                        placeholder="Phone Number"
                        value={newAddress.phone}
                        onChange={(e) =>
                          setNewAddress((p) => ({ ...p, phone: e.target.value }))
                        }
                        className="w-full rounded-md border border-[#C2C5E1] bg-white px-3 py-2.5 text-sm font-Nunito outline-0 focus:border-[#80B500]"
                      />
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Street Address"
                      value={newAddress.street}
                      onChange={(e) =>
                        setNewAddress((p) => ({ ...p, street: e.target.value }))
                      }
                      className="w-full rounded-md border border-[#C2C5E1] bg-white px-3 py-2.5 text-sm font-Nunito outline-0 focus:border-[#80B500]"
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        required
                        placeholder="City"
                        value={newAddress.city}
                        onChange={(e) =>
                          setNewAddress((p) => ({ ...p, city: e.target.value }))
                        }
                        className="w-full rounded-md border border-[#C2C5E1] bg-white px-3 py-2.5 text-sm font-Nunito outline-0 focus:border-[#80B500]"
                      />
                      <input
                        type="text"
                        placeholder="Postal Code"
                        value={newAddress.postalCode}
                        onChange={(e) =>
                          setNewAddress((p) => ({
                            ...p,
                            postalCode: e.target.value,
                          }))
                        }
                        className="w-full rounded-md border border-[#C2C5E1] bg-white px-3 py-2.5 text-sm font-Nunito outline-0 focus:border-[#80B500]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-md bg-[#80B500] hover:bg-[#6e9c00] px-5 py-2 text-sm font-bold text-white transition-colors cursor-pointer font-Nunito"
                    >
                      Save Address
                    </button>
                  </form>
                )}

                {addresses.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-gray-200 py-10 px-4 text-center text-sm text-[#546375] font-Nunito">
                    No saved addresses yet. Click &ldquo;Add Address&rdquo; to
                    add a delivery address.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className="rounded-lg border border-gray-200 p-4 flex flex-col justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-bold text-Primary font-Inter text-sm">
                              {addr.label}
                            </span>
                            {addr.isDefault && (
                              <span className="rounded bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 font-Nunito">
                                Default
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-[#546375] font-Nunito">
                            {addr.street}
                          </p>
                          <p className="text-sm text-[#546375] font-Nunito">
                            {addr.city}
                            {addr.postalCode ? `, ${addr.postalCode}` : ""}
                          </p>
                          {addr.phone && (
                            <p className="text-xs text-gray-500 font-Nunito mt-1">
                              Phone: {addr.phone}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs font-Nunito">
                          {!addr.isDefault ? (
                            <button
                              type="button"
                              onClick={() => handleSetDefaultAddress(addr.id)}
                              className="font-semibold text-[#80B500] hover:underline cursor-pointer"
                            >
                              Set as default
                            </button>
                          ) : (
                            <span className="text-gray-400">Primary</span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="font-semibold text-rose-600 hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </Container>

      {/* Order Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <div>
                <h3 className="text-lg font-bold text-Primary font-Inter">
                  Order {selectedOrder.id}
                </h3>
                <p className="text-xs text-[#546375] font-Nunito">
                  {formatDate(selectedOrder.createdAt)} ·{" "}
                  {selectedOrder.paymentMethod || "Card"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Close modal"
                className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="divide-y divide-gray-100 max-h-64 overflow-y-auto">
              {(selectedOrder.items || []).map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between py-2.5 text-sm font-Nunito"
                >
                  <div>
                    <p className="font-semibold text-Primary">{item.title}</p>
                    <p className="text-xs text-gray-500">
                      Qty: {item.quantity} × ${Number(item.price || 0).toFixed(2)}
                    </p>
                  </div>
                  <p className="font-bold text-Primary">
                    $
                    {(
                      Number(item.price || 0) * Number(item.quantity || 1)
                    ).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 text-sm font-Nunito">
              <span
                className={`font-bold ${
                  STATUS_COLORS[selectedOrder.status] || "text-gray-700"
                }`}
              >
                Status: {selectedOrder.status}
              </span>
              <span className="text-base font-bold text-Primary">
                Total: ${Number(selectedOrder.total || 0).toFixed(2)}
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Profile;
