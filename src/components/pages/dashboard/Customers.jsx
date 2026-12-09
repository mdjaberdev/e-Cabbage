import { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Search, Users } from "lucide-react";
import { getOrders, initDashboardStorage } from "../../../utils/dashboardStorage";
import { getRegisteredUsers, USER_AUTH_EVENT } from "../../../utils/userAuth";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number(value || 0));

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

export default function Customers() {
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

  const [customers, setCustomers] = useState(() => getRegisteredUsers());
  const [orders, setOrders] = useState(() => getOrders());
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let active = true;

    const syncData = () => {
      if (!active) return;
      setCustomers(getRegisteredUsers());
      setOrders(getOrders());
    };

    initDashboardStorage().then(syncData).catch(syncData);

    window.addEventListener(USER_AUTH_EVENT, syncData);
    window.addEventListener("cabbage:storage-updated", syncData);
    window.addEventListener("storage", syncData);
    return () => {
      active = false;
      window.removeEventListener(USER_AUTH_EVENT, syncData);
      window.removeEventListener("cabbage:storage-updated", syncData);
      window.removeEventListener("storage", syncData);
    };
  }, [outletContext.refreshKey]);

  const orderStatsByEmail = useMemo(() => {
    const stats = new Map();
    orders.forEach((order) => {
      const email = (order.customerEmail || "").trim().toLowerCase();
      if (!email) return;
      const current = stats.get(email) || { count: 0, spent: 0 };
      stats.set(email, {
        count: current.count + 1,
        spent: current.spent + Number(order.total || 0),
      });
    });
    return stats;
  }, [orders]);

  const filteredCustomers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return customers
      .filter((customer) => {
        if (!query) return true;
        const fullName = `${customer.firstName || ""} ${customer.lastName || ""}`.toLowerCase();
        return (
          fullName.includes(query) ||
          (customer.email || "").toLowerCase().includes(query) ||
          (customer.phone || "").toLowerCase().includes(query)
        );
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt || 0).getTime() -
          new Date(a.createdAt || 0).getTime(),
      );
  }, [customers, searchQuery]);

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
      {/* Toolbar */}
      <div className={`rounded-2xl border p-4 shadow-xs ${cardSurface}`}>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-sm">
            <Search
              className={`pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 ${mutedText}`}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search customers by name, email, phone..."
              className={`w-full rounded-xl border py-2.5 pr-4 pl-10 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 ${inputSurface}`}
            />
          </div>
          <p className={`text-xs font-medium ${mutedText}`}>
            {filteredCustomers.length} registered customer
            {filteredCustomers.length === 1 ? "" : "s"}
          </p>
        </div>
      </div>

      {/* Customers Table */}
      <div className={`overflow-hidden rounded-2xl border shadow-xs ${cardSurface}`}>
        <div className={`flex items-center gap-2 border-b px-5 py-4 ${dividerColor}`}>
          <Users className="h-4 w-4 text-emerald-500" />
          <h2 className="text-sm font-bold tracking-tight">Registered Customers</h2>
        </div>

        {filteredCustomers.length === 0 ? (
          <div className="py-12 px-4 text-center">
            <p className="text-sm font-semibold">No registered customers found</p>
            <p className={`mt-1 text-xs ${mutedText}`}>
              Users who register via /register will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead
                className={`border-b text-xs uppercase tracking-wider ${dividerColor} ${mutedText}`}
              >
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Customer</th>
                  <th className="px-5 py-3.5 font-semibold">Phone</th>
                  <th className="px-5 py-3.5 font-semibold">Address</th>
                  <th className="px-5 py-3.5 font-semibold">Orders</th>
                  <th className="px-5 py-3.5 font-semibold">Total Spent</th>
                  <th className="px-5 py-3.5 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody className={`divide-y ${dividerColor}`}>
                {filteredCustomers.map((customer) => {
                  const stats = orderStatsByEmail.get(
                    (customer.email || "").trim().toLowerCase(),
                  ) || { count: 0, spent: 0 };

                  return (
                    <tr
                      key={customer.id}
                      className={
                        isDark ? "hover:bg-slate-800/40" : "hover:bg-slate-50/80"
                      }
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold">
                          {customer.firstName} {customer.lastName}
                        </p>
                        <p className={`text-xs ${mutedText}`}>{customer.email}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        {customer.phone || "—"}
                      </td>
                      <td className={`px-5 py-3.5 text-xs max-w-xs truncate ${mutedText}`}>
                        {customer.address || "—"}
                      </td>
                      <td className="px-5 py-3.5 font-semibold">{stats.count}</td>
                      <td className="px-5 py-3.5 font-semibold text-emerald-500">
                        {formatCurrency(stats.spent)}
                      </td>
                      <td className={`px-5 py-3.5 text-xs ${mutedText}`}>
                        {formatDate(customer.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
