export function LogoMark({ className = "h-7 w-7" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="1.5" y="1.5" width="29" height="29" rx="8" className="fill-foreground" />
      <rect x="8" y="7" width="16" height="18" rx="2" className="fill-background" />
      <circle cx="16" cy="16" r="4.2" className="stroke-foreground" strokeWidth="1.8" />
      <path d="M11 11.5h10M11 20.5h6" className="stroke-foreground" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoMark />
      {compact ? null : (
        <span className="text-[15px] font-semibold tracking-tight">InvoiceZero</span>
      )}
    </span>
  );
}
