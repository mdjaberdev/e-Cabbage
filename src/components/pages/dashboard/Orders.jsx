import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Eye, FileText, Printer, Search, X } from "lucide-react";
import {
  getOrders,
  initDashboardStorage,
  updateOrder,
} from "../../../utils/dashboardStorage";

const ORDER_STATUSES = [
  "Pending",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const STATUS_BADGE_STYLES = {
  Delivered: {
    light: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dark: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  },
  Shipped: {
    light: "bg-sky-50 text-sky-700 border-sky-200",
    dark: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  },
  Processing: {
    light: "bg-indigo-50 text-indigo-700 border-indigo-200",
    dark: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  },
  Pending: {
    light: "bg-amber-50 text-amber-700 border-amber-200",
    dark: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  },
  Cancelled: {
    light: "bg-rose-50 text-rose-700 border-rose-200",
    dark: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  },
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function Orders() {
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

  const [orders, setOrders] = useState(() => getOrders());
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    let active = true;

    const syncFromStorage = () => {
      if (!active) return;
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

  useEffect(() => {
    if (!selectedOrder) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setSelectedOrder(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedOrder]);

  const filteredOrders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return orders
      .filter((order) => {
        const matchesStatus =
          statusFilter === "All" || order.status === statusFilter;
        const matchesQuery =
          !query ||
          (order.id || "").toLowerCase().includes(query) ||
          (order.customerName || "").toLowerCase().includes(query) ||
          (order.customerEmail || "").toLowerCase().includes(query);
        return matchesStatus && matchesQuery;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime(),
      );
  }, [orders, searchQuery, statusFilter]);

  const handleStatusChange = (orderId, nextStatus) => {
    const updated = updateOrder(orderId, { status: nextStatus });
    setOrders(getOrders());
    if (selectedOrder?.id === orderId && updated) {
      setSelectedOrder(updated);
    }
    window.dispatchEvent(new Event("cabbage:storage-updated"));
  };

  const cardSurface = isDark
    ? "border-slate-800/90 bg-slate-900/95 text-slate-100"
    : "border-slate-200/90 bg-white text-slate-900";
  const inputSurface = isDark
    ? "border-slate-700/90 bg-slate-800/90 text-slate-100 placeholder:text-slate-500"
    : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400";
  const mutedText = isDark ? "text-slate-400" : "text-slate-500";
  const dividerColor = isDark ? "border-slate-800/90" : "border-slate-100";

  return (
    <div className="space-y-6">
      {/* Search & Status Filter */}
      <div
        className={`flex flex-col gap-3 rounded-2xl border p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between ${cardSurface}`}
      >
        <div className="relative flex-1 lg:max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by order ID, customer, or email..."
            className={`w-full rounded-xl border py-2 pl-9 pr-8 text-sm outline-none transition-colors focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 ${inputSurface}`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear order search"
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
          {["All", ...ORDER_STATUSES].map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                  active
                    ? "bg-emerald-600 text-white shadow-2xs"
                    : isDark
                      ? "text-slate-400 hover:bg-slate-800/70 hover:text-slate-100"
                      : "text-slate-600 hover:bg-white hover:text-slate-900"
                }`}
              >
                {status}
              </button>
            );
          })}
        </div>
      </div>

      {/* Orders Table */}
      <div
        className={`overflow-hidden rounded-2xl border shadow-xs ${cardSurface}`}
      >
        <div
          className={`flex items-center justify-between gap-3 border-b px-5 py-4 ${dividerColor}`}
        >
          <div>
            <h2 className="text-sm font-semibold">Orders Queue</h2>
            <p className={`text-xs ${mutedText}`}>
              Update fulfillment status and inspect customer invoices
            </p>
          </div>
          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${
              isDark
                ? "bg-slate-800 text-slate-300"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {filteredOrders.length} of {orders.length} orders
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
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Invoice</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${dividerColor}`}>
              {filteredOrders.length === 0 ? (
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
                        <FileText className="h-5 w-5" />
                      </span>
                      <p className="text-sm font-semibold">
                        No orders match your filter
                      </p>
                      <p className={`text-xs ${mutedText}`}>
                        Try another search keyword or switch the order status
                        tab.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const statusStyle =
                    STATUS_BADGE_STYLES[order.status] ||
                    STATUS_BADGE_STYLES.Pending;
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
                        className={`whitespace-nowrap px-5 py-3.5 text-xs ${mutedText}`}
                      >
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 font-semibold tabular-nums">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5">
                        <select
                          value={order.status}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value)
                          }
                          aria-label={`Status for ${order.id}`}
                          className={`cursor-pointer rounded-xl border px-3 py-1.5 text-xs font-semibold outline-none transition-colors focus:ring-2 focus:ring-emerald-500/40 ${
                            isDark ? statusStyle.dark : statusStyle.light
                          }`}
                        >
                          {ORDER_STATUSES.map((status) => (
                            <option
                              key={status}
                              value={status}
                              className={
                                isDark
                                  ? "bg-slate-900 text-slate-100"
                                  : "bg-white text-slate-900"
                              }
                            >
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                            isDark
                              ? "border-slate-700/90 bg-slate-800/70 text-slate-200 hover:bg-slate-700"
                              : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs"
                          }`}
                        >
                          <Eye className="h-3.5 w-3.5 text-emerald-500" />
                          Details
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Invoice / Details Modal */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-xl rounded-2xl border p-6 shadow-2xl ${cardSurface}`}
          >
            <div
              className={`flex items-start justify-between gap-3 border-b pb-4 ${dividerColor}`}
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-500 ring-1 ring-inset ring-emerald-500/25">
                  <FileText className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base font-bold tracking-tight">
                    Invoice {selectedOrder.id}
                  </h3>
                  <p className={`text-xs ${mutedText}`}>
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className={`rounded-xl p-1.5 transition-colors ${
                  isDark
                    ? "text-slate-400 hover:bg-slate-800 hover:text-slate-100"
                    : "text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                }`}
                aria-label="Close invoice"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              className={`mt-4 grid grid-cols-1 gap-4 rounded-xl border p-4 text-sm sm:grid-cols-2 ${dividerColor} ${
                isDark ? "bg-slate-950/40" : "bg-slate-50/70"
              }`}
            >
              <div>
                <p
                  className={`text-[11px] font-semibold uppercase tracking-wider ${mutedText}`}
                >
                  Customer Details
                </p>
                <p className="mt-1 font-semibold">
                  {selectedOrder.customerName}
                </p>
                <p className={`text-xs ${mutedText}`}>
                  {selectedOrder.customerEmail}
                </p>
              </div>
              <div className="sm:text-right">
                <p
                  className={`text-[11px] font-semibold uppercase tracking-wider ${mutedText}`}
                >
                  Payment & Status
                </p>
                <p className="mt-1 font-semibold">
                  {selectedOrder.paymentMethod || "Card"}
                </p>
                <span
                  className={`mt-1 inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                    (STATUS_BADGE_STYLES[selectedOrder.status] ||
                      STATUS_BADGE_STYLES.Pending)[isDark ? "dark" : "light"]
                  }`}
                >
                  {selectedOrder.status}
                </span>
              </div>
            </div>

            <div
              className={`mt-5 overflow-hidden rounded-xl border ${dividerColor}`}
            >
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr
                    className={`border-b text-[11px] font-semibold uppercase tracking-wider ${dividerColor} ${mutedText} ${
                      isDark ? "bg-slate-800/60" : "bg-slate-50"
                    }`}
                  >
                    <th className="px-4 py-2.5">Item</th>
                    <th className="px-4 py-2.5 text-center">Qty</th>
                    <th className="px-4 py-2.5 text-right">Price</th>
                    <th className="px-4 py-2.5 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className={`divide-y ${dividerColor}`}>
                  {(selectedOrder.items || []).map((item, idx) => (
                    <tr key={`${item.productId || idx}`}>
                      <td className="px-4 py-2.5 font-medium">{item.title}</td>
                      <td className="px-4 py-2.5 text-center tabular-nums">
                        {item.quantity}
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums">
                        {formatCurrency(item.price)}
                      </td>
                      <td className="px-4 py-2.5 text-right font-semibold tabular-nums">
                        {formatCurrency(
                          Number(item.price || 0) * Number(item.quantity || 1),
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              className={`mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4 ${dividerColor}`}
            >
              <button
                type="button"
                onClick={() => window.print()}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  isDark
                    ? "border-slate-700 text-slate-200 hover:bg-slate-800"
                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                }`}
              >
                <Printer className="h-3.5 w-3.5 text-emerald-500" />
                Print Invoice
              </button>

              <div className="flex items-center gap-3">
                <span className={`text-sm font-medium ${mutedText}`}>
                  Order Total
                </span>
                <span className="text-lg font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(selectedOrder.total)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
