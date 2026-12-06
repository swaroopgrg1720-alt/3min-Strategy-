/**
 * Small product marks for comparison tables.
 * TradingView mark: Simple Icons (CC0), via react-icons. MT5 mark is a neutral text badge, not the official MetaTrader logo.
 */
export function TradingViewMark({ className = "" }: { className?: string }) {
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue/40 bg-blue/10 text-blue ${className}`} aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" role="img"><path d="M15.8654 8.2789c0 1.3541-1.0978 2.4519-2.452 2.4519-1.354 0-2.4519-1.0978-2.4519-2.452 0-1.354 1.0978-2.4518 2.452-2.4518 1.3541 0 2.4519 1.0977 2.4519 2.4519zM9.75 6H0v4.9038h4.8462v7.2692H9.75Zm8.5962 0H24l-5.1058 12.173h-5.6538z" /></svg>
    </span>
  );
}

export function MT5Mark({ className = "" }: { className?: string }) {
  return (
    <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-blue font-display text-[11px] font-bold tracking-wide text-bg ${className}`} aria-hidden="true">
      MT5
    </span>
  );
}
