const STYLES: Record<string, string> = {
  Submitted: "bg-marigold-soft text-ink",
  Reviewed: "bg-paper text-ink-soft border border-line",
  Shortlisted: "bg-leaf-soft text-leaf",
  Interview: "bg-leaf-soft text-leaf",
  Offered: "bg-leaf text-white",
  Rejected: "bg-rose-soft text-rose",
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${STYLES[status] ?? "bg-paper"}`}>
      {status}
    </span>
  );
}
