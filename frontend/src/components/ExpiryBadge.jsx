import { AlertTriangle, CheckCircle2, Clock, XCircle } from "lucide-react";

export default function ExpiryBadge({ expiryMeta, className = "" }) {
  if (!expiryMeta) return null;

  const { status, daysRemaining } = expiryMeta;

  if (status === "EXPIRED") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-700 border border-red-200 ${className}`}
      >
        <XCircle className="h-3.5 w-3.5" />
        EXPIRED ({Math.abs(daysRemaining)}d ago)
      </span>
    );
  }

  if (status === "OUT_OF_STOCK") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700 border border-slate-200 ${className}`}
      >
        <AlertTriangle className="h-3.5 w-3.5" />
        OUT OF STOCK
      </span>
    );
  }

  if (status === "NEAR_EXPIRY") {
    const label =
      daysRemaining === 0
        ? "Expires Today"
        : daysRemaining === 1
        ? "1 day left"
        : `${daysRemaining} days left`;

    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800 border border-amber-300 ${className}`}
      >
        <Clock className="h-3.5 w-3.5" />
        NEAR EXPIRY · {label}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 border border-emerald-200 ${className}`}
    >
      <CheckCircle2 className="h-3.5 w-3.5" />
      FRESH · {daysRemaining}d left
    </span>
  );
}
