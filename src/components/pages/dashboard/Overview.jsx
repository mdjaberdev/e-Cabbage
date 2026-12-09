import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  DollarSign,
  Package,
  Plus,
  ShoppingCart,
} from "lucide-react";
import {
  getOrders,
  getProducts,
  initDashboardStorage,
  updateProduct,
} from "../../../utils/dashboardStorage";

const LOW_STOCK_THRESHOLD = 10;

const ORDER_STATUS_STYLES = {
  Delivered: {
    light: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    dark: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  },
  Shipped: {
    light: "bg-sky-50 text-sky-700 ring-sky-600/20",
    dark: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  },
  Processing: {
    light: "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
    dark: "bg-indigo-500/15 text-indigo-300 ring-indigo-500/30",
  },
  Pending: {
    light: "bg-amber-50 text-amber-700 ring-amber-600/20",
    dark: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  },
  Cancelled: {
    light: "bg-rose-50 text-rose-700 ring-rose-600/20",
    dark: "bg-rose-500/15 text-rose-300 ring-rose-500/30",
  },
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(amount || 0));

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

function DashboardCard({ isDark, className = "", children }) {
  return (
    <section
      className={`rounded-2xl border shadow-xs transition-all duration-150 ${
        isDark
          ? "border-slate-800/90 bg-slate-900/95 text-slate-100"
          : "border-slate-200/90 bg-white text-slate-900"
      } ${className}`}
    >
      {children}
    </section>
  );
}

export default function Overview() {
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
  const [orders, setOrders] = useState(() => getOrders());

  useEffect(() => {
    let active = true;

    const syncFromStorage = () => {
      if (!active) return;
      setProducts(getProducts());
      setOrders(getOrders());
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

  const lowStockProducts = useMemo(
    () =>
      products
        .filter((product) => Number(product.stock ?? 0) < LOW_STOCK_THRESHOLD)
        .sort((a, b) => Number(a.stock ?? 0) - Number(b.stock ?? 0)),
    [products],
  );

  const recentOrders = useMemo(
    () =>
      [...orders]
        .sort(
          (a, b) =>
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime(),
        )
        .slice(0, 5),
    [orders],
  );

  const totalRevenue = useMemo(
    () =>
      orders
        .filter((order) => order.status !== "Cancelled")
        .reduce((sum, order) => sum + Number(order.total || 0), 0),
    [orders],
  );

  const handleRestock = (product) => {
    const nextStock = Number(product.stock ?? 0) + 5;
    updateProduct(product.id, { stock: nextStock });
    setProducts(getProducts());
    window.dispatchEvent(new Event("cabbage:storage-updated"));
  };

  const kpiCards = [
    {
      label: "Total Revenue",
      value: formatCurrency(totalRevenue),
      helper: `${orders.filter((o) => o.status !== "Cancelled").length} active orders`,
      icon: DollarSign,
      accent: isDark
        ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25"
        : "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-600/15",
      topBar: "bg-emerald-500",
    },
    {
      label: "Total Orders",
      value: orders.length,
      helper: `${orders.filter((o) => o.status === "Pending").length} pending fulfillment`,
      icon: ShoppingCart,
      accent: isDark
        ? "bg-sky-500/15 text-sky-400 ring-1 ring-sky-500/25"
        : "bg-sky-50 text-sky-600 ring-1 ring-sky-600/15",
      topBar: "bg-sky-500",
    },
    {
      label: "Total Products",
      value: products.length,
      helper: "Groceries catalog items",
      icon: Package,
      accent: isDark
        ? "bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/25"
        : "bg-indigo-50 text-indigo-600 ring-1 ring-indigo-600/15",
      topBar: "bg-indigo-500",
    },
    {
      label: "Low Stock (less than 10)",
      value: lowStockProducts.length,
      helper:
        lowStockProducts.length > 0 ? "Needs restocking" : "All stock healthy",
      icon: AlertTriangle,
      accent:
        lowStockProducts.length > 0
          ? isDark
            ? "bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/25"
            : "bg-amber-50 text-amber-600 ring-1 ring-amber-600/15"
          : isDark
            ? "bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25"
            : "bg-emerald-50 text-emerald-600 ring-1 ring-emerald-600/15",
      topBar: lowStockProducts.length > 0 ? "bg-amber-500" : "bg-emerald-500",
    },
  ];

  const mutedText = isDark ? "text-slate-400" : "text-slate-500";
  const dividerColor = isDark ? "border-slate-800/90" : "border-slate-100";

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map(
          ({ label, value, helper, icon, accent, topBar }) => {
            const Icon = icon;
            return (
            <DashboardCard
              key={label}
              isDark={isDark}
              className="group relative overflow-hidden p-5"
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-0.5 opacity-80 transition-opacity group-hover:opacity-100 ${topBar}`}
              />
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 space-y-1.5">
                  <p
                    className={`truncate text-xs font-semibold uppercase tracking-wider ${mutedText}`}
                  >
                    {label}
                  </p>
                  <p className="truncate text-2xl font-bold tracking-tight sm:text-[26px]">
                    {value}
                  </p>
                  <p className={`truncate text-xs ${mutedText}`}>{helper}</p>
                </div>
                <span
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-transform duration-150 group-hover:scale-105 ${accent}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            </DashboardCard>
            );
          },
        )}
      </div>

      {/* Main Overview Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Low Stock Alert List */}
        <DashboardCard isDark={isDark} className="flex flex-col xl:col-span-5">
          <div
            className={`flex items-center justify-between gap-3 border-b px-5 py-4 ${dividerColor}`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  lowStockProducts.length > 0
                    ? isDark
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-amber-50 text-amber-600"
                    : isDark
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-emerald-50 text-emerald-600"
                }`}
              >
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold">
                  Low Stock Alerts
                </h2>
                <p className={`truncate text-xs ${mutedText}`}>
                  Products with fewer than {LOW_STOCK_THRESHOLD} units
                </p>
              </div>
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                lowStockProducts.length > 0
                  ? isDark
                    ? "bg-amber-500/15 text-amber-300 ring-amber-500/30"
                    : "bg-amber-50 text-amber-700 ring-amber-600/20"
                  : isDark
                    ? "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30"
                    : "bg-emerald-50 text-emerald-700 ring-emerald-600/20"
              }`}
            >
              {lowStockProducts.length}
            </span>
          </div>

          <div className="flex-1 divide-y divide-inherit p-2">
            {lowStockProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-full ${
                    isDark
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-emerald-50 text-emerald-600"
                  }`}
                >
                  <CheckCircle2 className="h-6 w-6" />
                </span>
                <p className="text-sm font-semibold">Inventory looks great</p>
                <p className={`max-w-xs text-xs ${mutedText}`}>
                  All grocery items have at least {LOW_STOCK_THRESHOLD} units in
                  stock.
                </p>
              </div>
            ) : (
              lowStockProducts.map((product) => {
                const stock = Number(product.stock ?? 0);
                const stockPercent = Math.max(
                  0,
                  Math.min(
                    100,
                    Math.round((stock / LOW_STOCK_THRESHOLD) * 100),
                  ),
                );
                const isCritical = stock <= 3;

                return (
                  <div
                    key={product.id}
                    className={`flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors ${
                      isDark ? "hover:bg-slate-800/60" : "hover:bg-slate-50/90"
                    }`}
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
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
                          <Package className="h-4 w-4 text-slate-400" />
                        </span>
                      )}

                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="truncate text-sm font-medium leading-snug">
                          {product.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span
                            className={`font-semibold ${
                              isCritical
                                ? isDark
                                  ? "text-rose-400"
                                  : "text-rose-600"
                                : isDark
                                  ? "text-amber-400"
                                  : "text-amber-600"
                            }`}
                          >
                            {stock === 0 ? "Out of stock" : `${stock} left`}
                          </span>
                          <span className={mutedText}>•</span>
                          <span className={mutedText}>
                            {formatCurrency(product.price)}
                          </span>
                        </div>
                        <div
                          className={`h-1.5 w-full max-w-[160px] overflow-hidden rounded-full ${
                            isDark ? "bg-slate-800" : "bg-slate-100"
                          }`}
                        >
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              isCritical ? "bg-rose-500" : "bg-amber-500"
                            }`}
                            style={{ width: `${stockPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRestock(product)}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isDark
                          ? "border-emerald-500/30 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                          : "border-emerald-200/80 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      }`}
                    >
                      <Plus className="h-3.5 w-3.5" />5 Stock
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </DashboardCard>

        {/* Recent 5 Orders Table */}
        <DashboardCard
          isDark={isDark}
          className="overflow-hidden xl:col-span-7"
        >
          <div
            className={`flex items-center justify-between gap-3 border-b px-5 py-4 ${dividerColor}`}
          >
            <div className="min-w-0">
              <h2 className="truncate text-sm font-semibold">Recent Orders</h2>
              <p className={`truncate text-xs ${mutedText}`}>
                Latest 5 customer orders from local storage
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
                isDark
                  ? "bg-slate-800 text-slate-300"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {recentOrders.length} of {orders.length}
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
                  <th className="px-5 py-3">Order</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Items</th>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Total</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${dividerColor}`}>
                {recentOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className={`px-5 py-12 text-center text-sm ${mutedText}`}
                    >
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  recentOrders.map((order) => {
                    const statusStyle =
                      ORDER_STATUS_STYLES[order.status] ||
                      ORDER_STATUS_STYLES.Pending;
                    const itemCount = Array.isArray(order.items)
                      ? order.items.reduce(
                          (sum, item) => sum + Number(item.quantity || 1),
                          0,
                        )
                      : 0;

                    return (
                      <tr
                        key={order.id}
                        className={`transition-colors ${
                          isDark
                            ? "hover:bg-slate-800/50"
                            : "hover:bg-slate-50/80"
                        }`}
                      >
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold">
                          <span
                            className={`rounded-md px-2 py-1 ${
                              isDark
                                ? "bg-slate-800 text-slate-200"
                                : "bg-slate-100 text-slate-800"
                            }`}
                          >
                            {order.id}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium leading-tight">
                            {order.customerName}
                          </p>
                          <p className={`mt-0.5 text-xs ${mutedText}`}>
                            {order.customerEmail}
                          </p>
                        </td>
                        <td
                          className={`whitespace-nowrap px-5 py-3.5 text-xs font-medium ${mutedText}`}
                        >
                          {itemCount} {itemCount === 1 ? "item" : "items"}
                        </td>
                        <td
                          className={`whitespace-nowrap px-5 py-3.5 text-xs ${mutedText}`}
                        >
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-semibold tabular-nums">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                              isDark ? statusStyle.dark : statusStyle.light
                            }`}
                          >
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-current"
                            />
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </DashboardCard>
      </div>
    </div>
  );
}
