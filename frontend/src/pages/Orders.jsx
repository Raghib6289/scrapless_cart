import { CheckCircle2, Clock, MapPin, PackageCheck, RefreshCw, ShoppingBag, Truck } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";

const STEPS = ["Placed", "Confirmed", "Delivered"];

function normalizeStatus(status) {
  return status === "Completed" ? "Delivered" : status || "Placed";
}

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchOrders = useCallback(async ({ silent = false } = {}) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);
    try {
      const res = await axiosClient.get("/orders/my");
      setOrders(res.data?.orders || []);
    } catch {
      if (!silent) setOrders([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const timer = setInterval(() => {
      fetchOrders({ silent: true });
    }, 10000);
    return () => clearInterval(timer);
  }, [fetchOrders]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <PackageCheck className="h-7 w-7 text-emerald-600" />
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900">My Orders</h1>
            <p className="text-sm text-slate-500">
              Track live order confirmation and delivery updates from the store.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => fetchOrders({ silent: true })}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
          Refresh Status
        </button>
      </div>

      {loading ? (
        <div className="mt-6 space-y-4">
          {[1, 2].map((n) => (
            <div key={n} className="h-36 animate-pulse rounded-2xl bg-slate-200" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-slate-300" />
          <p className="mt-3 text-lg font-bold text-slate-800">No orders yet</p>
          <p className="mt-1 text-sm text-slate-500">Place an order to track it here.</p>
          <Link
            to="/catalogue"
            className="mt-5 inline-block rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-700"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((order) => {
            const status = normalizeStatus(order.status);
            const activeStepIdx = Math.max(0, STEPS.indexOf(status));
            const isDelivered = status === "Delivered";
            const isConfirmed = status === "Confirmed";

            const statusBadgeClass = isDelivered
              ? "bg-emerald-100 text-emerald-800 border-emerald-200"
              : isConfirmed
              ? "bg-amber-100 text-amber-800 border-amber-200"
              : "bg-blue-100 text-blue-800 border-blue-200";

            return (
              <div
                key={order._id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-xs font-semibold uppercase text-slate-400">Order ID </span>
                    <span className="font-mono text-xs font-bold text-slate-700">{order._id}</span>
                    <div className="text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleString()} &middot;{" "}
                      <span className="font-semibold text-slate-700">
                        {order.paymentMethod === "UPI" ? "UPI" : "Cash on Delivery"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-bold ${statusBadgeClass}`}
                    >
                      {status}
                    </span>
                    <span className="text-lg font-extrabold text-slate-900">
                      &#8377;{order.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>

                {/* Live Status Banner + Progress */}
                <div
                  className={`mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${
                    isDelivered
                      ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                      : isConfirmed
                      ? "border-amber-200 bg-amber-50 text-amber-900"
                      : "border-slate-200 bg-slate-50 text-slate-700"
                  }`}
                >
                  <div className="flex items-center gap-2 font-semibold">
                    {isDelivered ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        <span>
                          Your order has been delivered!
                          {order.deliveredAt
                            ? ` (${new Date(order.deliveredAt).toLocaleString()})`
                            : ""}
                        </span>
                      </>
                    ) : isConfirmed ? (
                      <>
                        <Truck className="h-4 w-4 text-amber-600" />
                        <span>Order confirmed by the store — out for delivery soon.</span>
                      </>
                    ) : (
                      <>
                        <Clock className="h-4 w-4 text-blue-600" />
                        <span>Order placed — waiting for store confirmation.</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {STEPS.map((step, idx) => (
                      <span
                        key={step}
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                          idx <= activeStepIdx
                            ? isDelivered
                              ? "bg-emerald-600 text-white"
                              : "bg-slate-800 text-white"
                            : "bg-white text-slate-400 border border-slate-200"
                        }`}
                      >
                        {step}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-3 divide-y divide-slate-100 text-sm">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between py-2">
                      <span className="text-slate-700">
                        {item.name} <span className="text-slate-400">&times; {item.quantity}</span>
                      </span>
                      <span className="font-semibold text-slate-900">
                        &#8377;{(item.unitPricePaid * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>

                {order.deliveryAddress?.fullAddress && (
                  <div className="mt-3 flex items-start gap-2 rounded-xl bg-stone-50 px-3 py-2 text-xs text-slate-600">
                    <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>
                      {order.deliveryAddress.fullAddress}, {order.deliveryAddress.city} -{" "}
                      {order.deliveryAddress.pincode}
                      {order.deliveryAddress.landmark ? ` (${order.deliveryAddress.landmark})` : ""}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
