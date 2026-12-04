// Dates from the API are ISO-8601 UTC strings. Always convert for display; never send local strings.
const DATE = new Intl.DateTimeFormat("en-NG", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
const TIME = new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit" });
const DAY = new Intl.DateTimeFormat("en-NG", { weekday: "short", day: "numeric", month: "short" });

function toDate(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(value) {
  const d = toDate(value);
  return d ? DATE.format(d) : "—";
}

export function formatTime(value) {
  const d = toDate(value);
  return d ? TIME.format(d) : "—";
}

export function formatDateTime(value) {
  const d = toDate(value);
  return d ? `${DATE.format(d)} · ${TIME.format(d)}` : "—";
}

export function formatDay(value) {
  const d = toDate(value);
  return d ? DAY.format(d) : "—";
}

export function isSameDay(a, b = new Date()) {
  const d = toDate(a);
  if (!d) return false;
  return d.getFullYear() === b.getFullYear() && d.getMonth() === b.getMonth() && d.getDate() === b.getDate();
}

export function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function dayLabel(value) {
  const d = toDate(value);
  if (!d) return "—";
  const today = startOfDay();
  if (isSameDay(d, today)) return "Today";
  if (isSameDay(d, addDays(today, 1))) return "Tomorrow";
  return DAY.format(d);
}

// "IN_PROGRESS" -> "In progress"
export function humanize(value) {
  if (!value) return "—";
  const text = String(value).replace(/_/g, " ").toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Convert a <input type="datetime-local"> value to the ISO UTC string the API expects.
export function toIso(localValue) {
  if (!localValue) return null;
  const d = new Date(localValue);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

// Value for a datetime-local input, from an ISO string.
export function toLocalInput(value) {
  const d = toDate(value);
  if (!d) return "";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
