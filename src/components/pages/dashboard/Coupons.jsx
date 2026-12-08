import { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { Plus, TicketPercent, Trash2 } from "lucide-react";
import {
  addCoupon,
  deleteCoupon,
  getCoupons,
  initDashboardStorage,
  updateCoupon,
} from "../../../utils/dashboardStorage";

export default function Coupons() {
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

  const [coupons, setCoupons] = useState(() => getCoupons());
  const [code, setCode] = useState("");
  const [discountValue, setDiscountValue] = useState("");
  const [discountType, setDiscountType] = useState("percentage");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const syncFromStorage = () => {
      if (!active) return;
      setCoupons(getCoupons());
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

  const syncStorageState = () => {
    setCoupons(getCoupons());
    window.dispatchEvent(new Event("cabbage:storage-updated"));
  };

  const handleAddCoupon = (e) => {
    e.preventDefault();
    const normalizedCode = code.trim().toUpperCase();
    const numericDiscount = Number(discountValue);

    if (!normalizedCode) {
      setError("Coupon code is required.");
      return;
    }
    if (coupons.some((c) => c.code?.toUpperCase() === normalizedCode)) {
      setError("A coupon with this code already exists.");
      return;
    }
    if (!Number.isFinite(numericDiscount) || numericDiscount <= 0) {
      setError("Enter a discount greater than 0.");
      return;
    }
    if (discountType === "percentage" && numericDiscount > 100) {
      setError("Percentage discount cannot exceed 100%.");
      return;
    }

    addCoupon({
      code: normalizedCode,
      discountType,
      discountValue: Number(numericDiscount.toFixed(2)),
      minOrderAmount: 0,
      expiresAt: "2027-12-31",
      isActive: true,
      usageCount: 0,
    });

    setCode("");
    setDiscountValue("");
    setDiscountType("percentage");
    setError("");
    syncStorageState();
  };

  const handleToggleActive = (coupon) => {
    updateCoupon(coupon.id, { isActive: !coupon.isActive });
    syncStorageState();
  };

  const handleDelete = (id) => {
    deleteCoupon(id);
    syncStorageState();
  };

  const cardSurface = isDark
    ? "border-slate-800 bg-slate-900 text-slate-100"
    : "border-slate-200 bg-white text-slate-900";
  const inputSurface = isDark
    ? "border-slate-700 bg-slate-800 text-slate-100 placeholder:text-slate-500"
    : "border-slate-200 bg-white text-slate-900 placeholder:text-slate-400";
  const mutedText = isDark ? "text-slate-400" : "text-slate-500";
  const dividerColor = isDark ? "border-slate-800" : "border-slate-100";

  return (
    <div className="space-y-6">
      {/* Add Coupon Form */}
      <form
        onSubmit={handleAddCoupon}
        className={`rounded-2xl border p-5 shadow-xs ${cardSurface}`}
      >
        <div className="mb-4 flex items-center gap-2">
          <TicketPercent className="h-5 w-5 text-emerald-500" />
          <h2 className="text-sm font-semibold">Create Coupon</h2>
        </div>

        {error && (
          <p className="mb-4 rounded-xl bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-500">
            {error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium">
              Coupon Code
            </label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="CABBAGE20"
              className={`w-full rounded-xl border px-3 py-2 text-sm font-mono uppercase outline-none focus:border-emerald-500 ${inputSurface}`}
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Discount</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              value={discountValue}
              onChange={(e) => setDiscountValue(e.target.value)}
              placeholder={discountType === "percentage" ? "15" : "5.00"}
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-emerald-500 ${inputSurface}`}
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium">Type</label>
            <select
              value={discountType}
              onChange={(e) => setDiscountType(e.target.value)}
              className={`w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-emerald-500 ${inputSurface}`}
            >
              <option value="percentage">Percent (%)</option>
              <option value="fixed">Fixed ($)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" />
              Add Coupon
            </button>
          </div>
        </div>
      </form>

      {/* Coupons Table */}
      <div className={`overflow-hidden rounded-2xl border shadow-xs ${cardSurface}`}>
        <div className={`flex items-center justify-between border-b px-5 py-4 ${dividerColor}`}>
          <h2 className="text-sm font-semibold">Active & Saved Coupons</h2>
          <span className={`text-xs font-medium ${mutedText}`}>
            {coupons.length} total
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr
                className={`border-b text-xs font-semibold uppercase tracking-wider ${dividerColor} ${mutedText}`}
              >
                <th className="px-5 py-3">Code</th>
                <th className="px-5 py-3">Discount</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Uses</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className={`divide-y ${dividerColor}`}>
              {coupons.length === 0 ? (
                <tr>
                  <td colSpan={6} className={`px-5 py-12 text-center text-sm ${mutedText}`}>
                    No coupons created yet.
                  </td>
                </tr>
              ) : (
                coupons.map((coupon) => (
                  <tr
                    key={coupon.id}
                    className={`transition-colors ${
                      isDark ? "hover:bg-slate-800/40" : "hover:bg-slate-50"
                    }`}
                  >
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <span
                        className={`inline-flex rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${
                          isDark
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            : "border-emerald-200 bg-emerald-50 text-emerald-700"
                        }`}
                      >
                        {coupon.code}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-semibold">
                      {coupon.discountType === "percentage"
                        ? `${coupon.discountValue}%`
                        : `$${Number(coupon.discountValue || 0).toFixed(2)}`}
                    </td>
                    <td className={`whitespace-nowrap px-5 py-3.5 capitalize ${mutedText}`}>
                      {coupon.discountType === "percentage" ? "Percent" : "Fixed"}
                    </td>
                    <td className={`whitespace-nowrap px-5 py-3.5 ${mutedText}`}>
                      {coupon.usageCount ?? 0}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={Boolean(coupon.isActive)}
                          onClick={() => handleToggleActive(coupon)}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                            coupon.isActive
                              ? "bg-emerald-600"
                              : isDark
                                ? "bg-slate-700"
                                : "bg-slate-300"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                              coupon.isActive ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                        <span
                          className={`text-xs font-medium ${
                            coupon.isActive ? "text-emerald-500" : mutedText
                          }`}
                        >
                          {coupon.isActive ? "Active" : "Inactive"}
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(coupon.id)}
                        className={`rounded-lg p-2 transition-colors ${
                          isDark
                            ? "text-slate-300 hover:bg-rose-500/15 hover:text-rose-400"
                            : "text-slate-600 hover:bg-rose-50 hover:text-rose-600"
                        }`}
                        aria-label={`Delete ${coupon.code}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
