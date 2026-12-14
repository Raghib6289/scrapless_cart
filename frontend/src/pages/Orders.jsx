import { MapPin, PackageCheck, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axiosClient from "../api/axiosClient";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    axiosClient
      .get("/orders/my")
      .then((res) => {
        if (!cancelled) setOrders(res.data?.orders || []);
      })
      .catch(() => {
        if (!cancelled) setOrders([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex items-center gap-2.5">
        <PackageCheck className="h-7 w-7 text-emerald-600" />
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">My Orders</h1>
          <p className="text-sm text-slate-500">
            Completed &amp; placed orders also power your 30% purchase-history recommendation score.
          </p>
        </div>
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
          {orders.map((order) => (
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
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      order.status === "Completed"
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-blue-100 text-blue-800"
                    }`}
                  >
                    {order.status}
                  </span>
                  <span className="text-lg font-extrabold text-slate-900">
                    &#8377;{order.totalAmount.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="mt-3 divide-y divide-slate-100 text-sm">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between py-2">
                    <span className="text-slate-700">
                      {item.name} <span className="text-slate-400">× {item.quantity}</span>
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
          ))}
        </div>
      )}
    </div>
  );
}
