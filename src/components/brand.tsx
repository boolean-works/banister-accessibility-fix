/** Banister mark: a handrail on three balusters. */
export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="7" fill="#14213d" />
      <path d="M5 12.5c6-4.5 16-4.5 22 0" fill="none" stroke="#c8963e" strokeWidth="3" strokeLinecap="round" />
      <path d="M9 11v14M16 9v16M23 11v14" stroke="#f7f5ef" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M6 25.5h20" stroke="#f7f5ef" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

export function Wordmark() {
  return (
    <span className="flex items-center gap-2.5">
      <Mark />
      <span className="font-display text-xl font-semibold tracking-tight">Banister</span>
    </span>
  )
}
