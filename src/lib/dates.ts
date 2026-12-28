import type { DateFormat } from "../types/models";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export function formatDate(isoDate: string, format: DateFormat): string {
  if (!isoDate) {
    return "";
  }
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) {
    return isoDate;
  }
  const dd = String(day).padStart(2, "0");
  const mm = String(month).padStart(2, "0");
  const mon = MONTHS[month - 1] ?? "";
  switch (format) {
    case "YYYY-MM-DD":
      return `${year}-${mm}-${dd}`;
    case "DD/MM/YYYY":
      return `${dd}/${mm}/${year}`;
    case "MM/DD/YYYY":
      return `${mm}/${dd}/${year}`;
    case "D MMM YYYY":
      return `${day} ${mon} ${year}`;
    case "MMM D, YYYY":
      return `${mon} ${day}, ${year}`;
    default:
      return isoDate;
  }
}

export function isOverdue(dueDate: string, status: string, today: string): boolean {
  if (!dueDate || status === "paid" || status === "draft") {
    return false;
  }
  return dueDate < today;
}

export function monthKey(isoDate: string): string {
  return isoDate.slice(0, 7);
}

export function inDateRange(
  isoDate: string,
  from: string | null,
  to: string | null,
): boolean {
  if (from && isoDate < from) {
    return false;
  }
  if (to && isoDate > to) {
    return false;
  }
  return true;
}
