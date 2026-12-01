// APPLY mark: a doorway (the arch) with a check mark inside. Drawn as SVG so it stays sharp at any size.
export function LogoMark({ size = 28, animate = false }: { size?: number; animate?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" role="img" aria-label="APPLY logo" className={animate ? "logo-draw" : undefined}>
      <defs>
        <linearGradient id="apply-logo-bg" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#14B8A6" />
          <stop offset="1" stopColor="#0B5A54" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#apply-logo-bg)" />
      <path d="M8.5 25.5V15a7.5 7.5 0 0 1 15 0v10.5" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className="logo-arch" />
      <path d="M12.6 18.6l2.6 2.7 5.2-5.9" fill="none" stroke="#FF8A6B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" className="logo-check" />
    </svg>
  );
}

export function Logo({ size = 24, light = false }: { size?: number; light?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <LogoMark size={size} />
      <span className={`text-[14px] font-semibold tracking-tight ${light ? "text-white" : ""}`}>APPLY</span>
    </span>
  );
}
