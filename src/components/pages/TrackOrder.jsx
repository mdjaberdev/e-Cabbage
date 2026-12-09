import React, { useEffect, useState } from "react";
import Container from "../common/Container";
import {
  FaSearch,
  FaBoxOpen,
  FaTruck,
  FaCheckCircle,
  FaSpinner,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import { getOrders, initDashboardStorage } from "../../utils/dashboardStorage";

const STATUS_META = {
  Pending: {
    note: "Awaiting verification",
    badge: "text-amber-600",
    dot: "bg-amber-500 animate-pulse",
  },
  Processing: {
    note: "Being prepared",
    badge: "text-indigo-600",
    dot: "bg-indigo-500 animate-pulse",
  },
  Shipped: {
    note: "On the way",
    badge: "text-sky-600",
    dot: "bg-sky-500 animate-pulse",
  },
  Delivered: {
    note: "Completed",
    badge: "text-[#80B500]",
    dot: "bg-[#80B500]",
  },
  Cancelled: {
    note: "Order cancelled",
    badge: "text-rose-600",
    dot: "bg-rose-500",
  },
};

function findTrackedOrder(orderIdQuery) {
  const normalized = orderIdQuery.toLowerCase().trim();
  if (!normalized) return null;

  const dashboardOrders = getOrders();
  const dashboardOrder = dashboardOrders.find(
    (ord) => (ord.id || "").toLowerCase() === normalized,
  );

  let legacyOrders = [];
  try {
    const raw = localStorage.getItem("myOrders");
    const parsed = raw ? JSON.parse(raw) : [];
    legacyOrders = Array.isArray(parsed) ? parsed : [];
  } catch {
    legacyOrders = [];
  }
  const legacyOrder = legacyOrders.find(
    (ord) => (ord.orderId || "").toLowerCase() === normalized,
  );

  if (!dashboardOrder && !legacyOrder) return null;

  const legacyCustomer = legacyOrder?.customer || {};
  const customerName =
    `${legacyCustomer.firstName || ""} ${legacyCustomer.lastName || ""}`.trim() ||
    dashboardOrder?.customerName ||
    "Customer";

  return {
    orderId: dashboardOrder?.id || legacyOrder?.orderId,
    date:
      legacyOrder?.date ||
      (dashboardOrder?.createdAt
        ? new Date(dashboardOrder.createdAt).toLocaleDateString()
        : "—"),
    customerName,
    phone: legacyCustomer.phone || "",
    address: [legacyCustomer.address, legacyCustomer.city]
      .filter(Boolean)
      .join(", "),
    paymentMethod:
      legacyCustomer.paymentMethod || dashboardOrder?.paymentMethod || "Card",
    senderNumber: legacyCustomer.senderNumber || "",
    transactionId: legacyCustomer.transactionId || "",
    status: dashboardOrder?.status || legacyOrder?.status || "Pending",
    totalAmount: Number(
      dashboardOrder?.total ?? legacyOrder?.totalAmount ?? 0,
    ),
  };
}

const TrackOrder = () => {
  const [searchId, setSearchId] = useState("");
  const [searchedOrder, setSearchedOrder] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    initDashboardStorage().catch(() => {});
  }, []);

  useEffect(() => {
    if (!searchedOrder?.orderId) return;
    const syncOrder = () => {
      const refreshed = findTrackedOrder(searchedOrder.orderId);
      if (refreshed) setSearchedOrder(refreshed);
    };
    window.addEventListener("cabbage:storage-updated", syncOrder);
    window.addEventListener("storage", syncOrder);
    return () => {
      window.removeEventListener("cabbage:storage-updated", syncOrder);
      window.removeEventListener("storage", syncOrder);
    };
  }, [searchedOrder?.orderId]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchId.trim()) return;

    setLoading(true);
    setSearchedOrder(null);
    setNotFound(false);

    setTimeout(() => {
      const found = findTrackedOrder(searchId);

      if (found) {
        setSearchedOrder(found);
        setNotFound(false);
      } else {
        setSearchedOrder(null);
        setNotFound(true);
      }
      setLoading(false);
    }, 800);
  };

  return (
    <section className="bg-gray-50/50 min-h-screen py-16">
      <Container>
        <div className="max-w-xl mx-auto bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold font-Inter text-Primary text-center mb-2">
            Track Your Order
          </h2>
          <p className="text-sm text-[#666E77] text-center mb-6">
            Enter your{" "}
            <span className="font-semibold text-gray-800">
              Order Reference ID
            </span>{" "}
            (e.g. ORD-XXXXXX) received during checkout.
          </p>

          <form onSubmit={handleSearch} className="flex gap-2 mb-8">
            <input
              type="text"
              value={searchId}
              onChange={(e) => setSearchId(e.target.value)}
              placeholder="Enter Order ID (e.g. ORD-123456)"
              className="w-full border border-gray-200 rounded-lg p-3 text-sm focus:outline-none focus:border-[#80B500]"
              required
            />
            <button
              type="submit"
              className="bg-[#80B500] hover:bg-[#6e9c00] text-white px-6 rounded-lg font-bold text-sm transition-colors cursor-pointer flex items-center justify-center min-w-[100px]"
            >
              {loading ? <FaSpinner className="animate-spin" /> : "Track"}
            </button>
          </form>

          {/* not found  */}
          {notFound && (
            <div className="text-center py-6 text-red-500 text-sm font-medium bg-red-50 rounded-lg border border-red-100">
              Sorry! No order found with this ID. Please check and try again.
            </div>
          )}

          {/* order details  */}
          {searchedOrder && (
            <div className="border border-gray-100 rounded-xl p-6 bg-gray-50/50 space-y-4">
              <div className="flex justify-between items-center border-b pb-3">
                <div>
                  <span className="text-xs text-gray-400 block">Order ID</span>
                  <span className="font-bold text-gray-800 text-sm">
                    {searchedOrder.orderId}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-gray-400 block">
                    Order Date
                  </span>
                  <span className="font-medium text-gray-600 text-sm">
                    {searchedOrder.date}
                  </span>
                </div>
              </div>

              <div className="space-y-1.5 text-sm text-[#666E77]">
                <p>
                  <strong className="text-gray-800">Customer Name:</strong>{" "}
                  {searchedOrder.customerName}
                </p>
                {searchedOrder.phone && (
                  <p>
                    <strong className="text-gray-800">Phone:</strong>{" "}
                    {searchedOrder.phone}
                  </p>
                )}
                {searchedOrder.address && (
                  <p>
                    <strong className="text-gray-800">Delivery Address:</strong>{" "}
                    {searchedOrder.address}
                  </p>
                )}
                <p>
                  <strong className="text-gray-800">Payment Method:</strong>{" "}
                  <span className="uppercase font-semibold text-gray-800">
                    {searchedOrder.paymentMethod}
                  </span>
                </p>

                {(searchedOrder.paymentMethod.toLowerCase() === "bkash" ||
                  searchedOrder.paymentMethod.toLowerCase() === "nagad") &&
                  (searchedOrder.senderNumber || searchedOrder.transactionId) && (
                    <div className="bg-green-50/70 p-3 rounded-lg border border-green-200 mt-2 space-y-1 text-xs">
                      <p>
                        <span className="font-semibold text-gray-700">
                          Sender Number:
                        </span>{" "}
                        <span className="text-gray-900 font-mono">
                          {searchedOrder.senderNumber}
                        </span>
                      </p>
                      <p>
                        <span className="font-semibold text-gray-700">
                          TrxID:
                        </span>{" "}
                        <span className="text-gray-900 font-mono font-bold">
                          {searchedOrder.transactionId}
                        </span>
                      </p>
                    </div>
                  )}
              </div>

              <div className="border-t pt-4">
                <h4 className="font-bold text-xs text-gray-700 uppercase mb-3">
                  Order Status
                </h4>
                {(() => {
                  const statusInfo = STATUS_META[searchedOrder.status] || {
                    note: "Status updated",
                    badge: "text-[#80B500]",
                    dot: "bg-[#80B500]",
                  };
                  return (
                    <div
                      className={`flex items-center justify-between text-xs font-semibold bg-white p-3 rounded-lg border border-gray-100 ${statusInfo.badge}`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${statusInfo.dot}`}
                        ></span>
                        Your order is currently{" "}
                        <strong className="text-gray-800 ml-0.5">
                          {searchedOrder.status}
                        </strong>{" "}
                        ({statusInfo.note}).
                      </span>
                    </div>
                  );
                })()}
              </div>

              <div className="border-t pt-4 flex justify-between items-center text-sm font-bold">
                <span className="text-gray-700">Total Payable:</span>
                <span className="text-[#80B500]">
                  ${searchedOrder.totalAmount.toFixed(2)}
                </span>
              </div>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
};

export default TrackOrder;
