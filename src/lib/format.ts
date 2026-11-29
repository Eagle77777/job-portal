/** Format an annual INR salary range in lakhs per annum, e.g. "₹9–16 LPA". */
export function formatSalary(min: number | null, max: number | null): string | null {
  const lpa = (n: number) => {
    const v = n / 100000;
    return Number.isInteger(v) ? String(v) : v.toFixed(1).replace(/\.0$/, "");
  };
  if (min && max) return min === max ? `₹${lpa(min)} LPA` : `₹${lpa(min)}–${lpa(max)} LPA`;
  if (min) return `From ₹${lpa(min)} LPA`;
  if (max) return `Up to ₹${lpa(max)} LPA`;
  return null;
}

export function timeAgo(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const mins = Math.max(1, Math.round((Date.now() - d.getTime()) / 60000));
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return days === 1 ? "yesterday" : `${days} days ago`;
  return d.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
}

export function formatDate(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return d.toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" });
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

/** True when the date is within the last `hours` hours. */
export function isRecent(date: Date | string, hours = 48): boolean {
  return Date.now() - new Date(date).getTime() < hours * 3600 * 1000;
}
