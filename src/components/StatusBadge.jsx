import { cn } from "./cn";

// Status values come from the backend contract. Add new ones here when the backend adds them.
const tones = {
  success: "bg-success-soft text-success",
  info: "bg-primary-soft text-primary",
  warn: "bg-warn-soft text-warn",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-surface text-ink-soft",
};

const statusTone = {
  ACTIVE: "success",
  APPROVED: "success",
  VERIFIED: "success",
  CONFIRMED: "success",
  COMPLETED: "success",
  VALID: "success",
  RESOLVED: "success",
  PAID: "success",
  BOARDING: "info",
  BOARDED: "info",
  IN_PROGRESS: "info",
  SCHEDULED: "info",
  INVESTIGATING: "info",
  PENDING: "warn",
  PENDING_VERIFICATION: "warn",
  PENDING_APPROVAL: "warn",
  PENDING_PAYMENT: "warn",
  OPEN: "warn",
  CANCELLED: "danger",
  REJECTED: "danger",
  SUSPENDED: "danger",
  DEACTIVATED: "danger",
  EXPIRED: "danger",
  INTERRUPTED: "danger",
  REFUNDED: "neutral",
  USED: "neutral",
  CLOSED: "neutral",
};

// "PENDING_PAYMENT" -> "Pending payment"
function toLabel(status) {
  const text = String(status).replaceAll("_", " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function StatusBadge({ status, label, className }) {
  const tone = statusTone[status] || "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
        tones[tone],
        className
      )}
    >
      {label || toLabel(status)}
    </span>
  );
}
