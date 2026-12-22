/** Tiny 2×2 pixel cluster used as the availability mark (replaces the old dot). */
export function PixelMark({ className = "" }: { className?: string }) {
  return (
    <span className={`grid shrink-0 grid-cols-2 gap-[2px] ${className}`} aria-hidden="true">
      <span className="size-[5px] rounded-[1px] bg-brand" />
      <span className="size-[5px] rounded-[1px] bg-ink/25" />
      <span className="size-[5px] rounded-[1px] bg-ink/25" />
      <span className="size-[5px] rounded-[1px] bg-ink" />
    </span>
  );
}
