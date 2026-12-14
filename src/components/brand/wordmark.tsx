import { cn } from "cn";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-heading text-xl tracking-tight", className)}>
      <span
        aria-hidden="true"
        className="btn-solid grid size-[1.4em] place-items-center rounded-[0.45em] font-sans text-[0.6em] font-semibold tracking-normal"
      >
        M
      </span>
      Momon
    </span>
  );
}
