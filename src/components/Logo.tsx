// The mark: four network nodes joined into the letter N, in the four wire-pair colours.
export function Logo({ size = 28 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden>
      <path d="M8 24V8l16 16V8" fill="none" stroke="currentColor" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={8} cy={24} r={4.5} fill="#e8731a" stroke="currentColor" strokeWidth={2} />
      <circle cx={8} cy={8} r={4.5} fill="#2563c9" stroke="currentColor" strokeWidth={2} />
      <circle cx={24} cy={24} r={4.5} fill="#a8693c" stroke="currentColor" strokeWidth={2} />
      <circle cx={24} cy={8} r={4.5} fill="#2e9b57" stroke="currentColor" strokeWidth={2} />
    </svg>
  );
}
