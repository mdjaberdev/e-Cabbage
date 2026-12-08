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
      className={`rounded-2xl border shadow-xs transition-colors ${
        isDark
          ? "border-slate-800 bg-slate-900 text-slate-100"
          : "border-slate-200 bg-white text-slate-900"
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
        ? "bg-emerald-500/15 text-emerald-400"
        : "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Total Orders",
      value: orders.length,
      helper: `${orders.filter((o) => o.status === "Pending").length} pending`,
      icon: ShoppingCart,
      accent: isDark ? "bg-sky-500/15 text-sky-400" : "bg-sky-50 text-sky-600",
    },
    {
      label: "Total Products",
      value: products.length,
      helper: "Groceries catalog",
      icon: Package,
      accent: isDark
        ? "bg-indigo-500/15 text-indigo-400"
        : "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Low Stock (< 10)",
      value: lowStockProducts.length,
      helper:
        lowStockProducts.length > 0 ? "Needs restocking" : "All stock healthy",
      icon: AlertTriangle,
      accent:
        lowStockProducts.length > 0
          ? isDark
            ? "bg-amber-500/15 text-amber-400"
            : "bg-amber-50 text-amber-600"
          : isDark
            ? "bg-emerald-500/15 text-emerald-400"
            : "bg-emerald-50 text-emerald-600",
    },
  ];

  const mutedText = isDark ? "text-slate-400" : "text-slate-500";
  const dividerColor = isDark ? "border-slate-800" : "border-slate-100";

  return (
    <div className="space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map(({ label, value, helper, icon: Icon, accent }) => (
          <DashboardCard key={label} isDark={isDark} className="p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p
                  className={`text-xs font-medium uppercase tracking-wider ${mutedText}`}
                >
                  {label}
                </p>
                <p className="text-2xl font-bold tracking-tight">{value}</p>
                <p className={`text-xs ${mutedText}`}>{helper}</p>
              </div>
              <span
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${accent}`}
              >
                <Icon className="h-5 w-5" />
              </span>
            </div>
          </DashboardCard>
        ))}
      </div>

      {/* Main Overview Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Low Stock Alert List */}
        <DashboardCard isDark={isDark} className="xl:col-span-5 flex flex-col">
          <div
            className={`flex items-center justify-between border-b px-5 py-4 ${dividerColor}`}
          >
            <div className="flex items-center gap-2.5">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <div>
                <h2 className="text-sm font-semibold">Low Stock Alerts</h2>
                <p className={`text-xs ${mutedText}`}>
                  Products with fewer than {LOW_STOCK_THRESHOLD} units
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                lowStockProducts.length > 0
                  ? isDark
                    ? "bg-amber-500/15 text-amber-300"
                    : "bg-amber-50 text-amber-700"
                  : isDark
                    ? "bg-emerald-500/15 text-emerald-300"
                    : "bg-emerald-50 text-emerald-700"
              }`}
            >
              {lowStockProducts.length}
            </span>
          </div>

          <div className="divide-y divide-inherit p-2">
            {lowStockProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2 py-10 text-center">
                <CheckCircle2 className="h-9 w-9 text-emerald-500" />
                <p className="text-sm font-medium">Inventory looks great</p>
                <p className={`text-xs ${mutedText}`}>
                  No products are below {LOW_STOCK_THRESHOLD} units.
                </p>
              </div>
            ) : (
              lowStockProducts.map((product) => {
                const stock = Number(product.stock ?? 0);
                return (
                  <div
                    key={product.id}
                    className={`flex items-center justify-between gap-3 rounded-xl px-3 py-3 transition-colors ${
                      isDark ? "hover:bg-slate-800/60" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {product.thumbnail ? (
                        <img
                          src={product.thumbnail}
                          alt={product.title}
                          className={`h-10 w-10 shrink-0 rounded-xl border object-cover ${
                            isDark
                              ? "border-slate-700 bg-slate-800"
                              : "border-slate-200 bg-slate-100"
                          }`}
                        />
                      ) : (
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                            isDark ? "bg-slate-800" : "bg-slate-100"
                          }`}
                        >
                          <Package className="h-4 w-4 text-slate-400" />
                        </span>
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {product.title}
                        </p>
                        <div className="flex items-center gap-2 text-xs">
                          <span
                            className={`font-semibold ${
                              stock <= 3 ? "text-rose-500" : "text-amber-500"
                            }`}
                          >
                            {stock === 0 ? "Out of stock" : `${stock} left`}
                          </span>
                          <span className={mutedText}>•</span>
                          <span className={mutedText}>
                            {formatCurrency(product.price)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRestock(product)}
                      className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                        isDark
                          ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                          : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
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
          className="xl:col-span-7 overflow-hidden"
        >
          <div
            className={`flex items-center justify-between border-b px-5 py-4 ${dividerColor}`}
          >
            <div>
              <h2 className="text-sm font-semibold">Recent Orders</h2>
              <p className={`text-xs ${mutedText}`}>
                Latest 5 customer orders from local storage
              </p>
            </div>
            <span className={`text-xs font-medium ${mutedText}`}>
              Showing {recentOrders.length} of {orders.length}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr
                  className={`border-b text-xs font-semibold uppercase tracking-wider ${dividerColor} ${mutedText}`}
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
                      className={`px-5 py-10 text-center text-sm ${mutedText}`}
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
                          isDark ? "hover:bg-slate-800/40" : "hover:bg-slate-50"
                        }`}
                      >
                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-semibold">
                          {order.id}
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="font-medium leading-tight">
                            {order.customerName}
                          </p>
                          <p className={`text-xs ${mutedText}`}>
                            {order.customerEmail}
                          </p>
                        </td>
                        <td
                          className={`whitespace-nowrap px-5 py-3.5 ${mutedText}`}
                        >
                          {itemCount} {itemCount === 1 ? "item" : "items"}
                        </td>
                        <td
                          className={`whitespace-nowrap px-5 py-3.5 text-xs ${mutedText}`}
                        >
                          {formatDate(order.createdAt)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5 font-semibold">
                          {formatCurrency(order.total)}
                        </td>
                        <td className="whitespace-nowrap px-5 py-3.5">
                          <span
                            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                              isDark ? statusStyle.dark : statusStyle.light
                            }`}
                          >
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
