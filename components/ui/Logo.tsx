export function LogoMark({ size = 36 }: { size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo-sm.png" width={size} height={size} alt="" aria-hidden="true" style={{ width: size, height: size }} />;
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display font-bold tracking-[0.14em] text-ink ${className}`}>
      VEYRA <span className="text-accent">FUNDING</span>
    </span>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark size={40} />
      <Wordmark className="text-[14px]" />
    </span>
  );
}
