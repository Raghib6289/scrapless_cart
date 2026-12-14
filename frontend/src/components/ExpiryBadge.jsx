import { CheckCircle2, Leaf, Package, Tag } from "lucide-react";

const TONE_CLASSES = {
  emerald: "bg-emerald-100 text-emerald-800 border-emerald-200",
  amber: "bg-amber-100 text-amber-800 border-amber-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function ExpiryBadge({ expiryMeta, className = "" }) {
  if (!expiryMeta) return null;

  const { status, freshnessBadge, tone } = expiryMeta;

  if (status === "EXPIRED" || status === "OUT_OF_STOCK") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONE_CLASSES.slate} ${className}`}
      >
        <Package className="h-3.5 w-3.5" />
        {freshnessBadge || (status === "OUT_OF_STOCK" ? "Restocking Soon" : "Off-Shelf")}
      </span>
    );
  }

  if (status === "NEAR_EXPIRY") {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
          TONE_CLASSES[tone] || TONE_CLASSES.amber
        } ${className}`}
      >
        <Tag className="h-3.5 w-3.5" />
        {freshnessBadge || "Daily Fresh Flash"}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        TONE_CLASSES[tone] || TONE_CLASSES.emerald
      } ${className}`}
    >
      {tone === "emerald" ? (
        <Leaf className="h-3.5 w-3.5" />
      ) : (
        <CheckCircle2 className="h-3.5 w-3.5" />
      )}
      {freshnessBadge || "Peak Freshness"}
    </span>
  );
}
