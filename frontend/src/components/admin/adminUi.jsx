// Small shared building blocks for the admin forms, so every panel looks the
// same without repeating long Tailwind class strings.

import { cn } from "@/lib/utils";

// Tailwind classes shared by every admin text input / textarea / select.
export const inputStyles =
  "w-full rounded-xl border border-fg/10 bg-fg/3 px-4 py-3 text-sm text-fg placeholder:text-fg/30 outline-none transition-colors focus:border-brand/60";

export const cardStyles = "rounded-3xl border border-fg/10 bg-fg/2 p-6 sm:p-8";

// A labelled form control. Pass the input/textarea/select as children.
export function Field({ label, hint, className = "", children }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-2 block text-sm text-fg/70">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-fg/40">{hint}</span> : null}
    </label>
  );
}

// Inline success / error message used by the panels.
export function Notice({ type = "error", children }) {
  if (!children) return null;

  return (
    <p
      className={cn(
        "text-sm",
        type === "success"
          ? "text-emerald-500 dark:text-emerald-400"
          : "text-rose-500 dark:text-rose-400",
      )}
    >
      {children}
    </p>
  );
}
