// The round badge of an award: a tick on its colour once it is earned, a padlock until then.
export function AwardMark({ color }: { color?: string }) {
  return (
    <span className={`grid h-10 w-10 flex-none place-items-center rounded-full border-2 ${color ? "pop border-ink" : "border-line"}`} style={color ? { background: `var(--color-pair-${color})` } : undefined} aria-hidden>
      <svg viewBox="0 0 20 20" className={`h-5 w-5 ${color ? "text-white" : "text-line"}`} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
        <path d={color ? "M4 10.5l4 4 8-9" : "M6 9V6.5a4 4 0 0 1 8 0V9M4.5 9h11v8h-11z"} strokeWidth={color ? 3 : 2} />
      </svg>
    </span>
  );
}
