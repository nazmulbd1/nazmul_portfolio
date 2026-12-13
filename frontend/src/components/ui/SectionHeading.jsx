import { cn } from "@/lib/utils";

// Shared heading block used by every section so they all look the same.
export default function SectionHeading({ eyebrow, title, description, align = "center" }) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
      )}
    >
      {eyebrow ? (
        <span className="text-brand text-xs font-semibold tracking-[0.2em] uppercase">
          {eyebrow}
        </span>
      ) : null}

      <h2 className="mt-3 text-3xl font-bold text-fg sm:text-4xl">{title}</h2>

      {description ? (
        <p className="mt-4 text-sm leading-relaxed text-fg/60 sm:text-base">
          {description}
        </p>
      ) : null}
    </div>
  );
}
