export function Logo({ small = false }: { small?: boolean }) {
  const size = small ? 20 : 26;
  return (
    <span className="inline-flex items-center gap-2 text-ink">
      <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden="true">
        <rect width="26" height="26" rx="6" fill="#F2A900" />
        <path
          d="M7 13.5l4 4 8-9"
          fill="none"
          stroke="#14213D"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className={`font-[family-name:var(--font-display)] font-bold tracking-tight ${small ? "text-base" : "text-xl"}`}
      >
        Shortlist
      </span>
    </span>
  );
}
