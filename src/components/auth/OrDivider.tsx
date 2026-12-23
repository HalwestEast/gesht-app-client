/** A dashed "ticket" line with "or" in the middle, between two ways to sign in. */
export function OrDivider() {
  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex-1 border-t-2 border-dashed border-ink/20"
      />
      <span className="text-[11px] font-extrabold tracking-widest text-ink/60 uppercase">
        or
      </span>
      <span
        aria-hidden="true"
        className="flex-1 border-t-2 border-dashed border-ink/20"
      />
    </div>
  )
}
