import Link from "next/link";
import { cn } from "@/lib/utils";

// Reusable button.
// - pass `href` + `external` for an outside link
// - pass only `href` for a link inside the site
// - pass no `href` for a real <button>

const baseStyles =
  "inline-flex items-center justify-center gap-2 rounded-full font-medium transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60";

const variantStyles = {
  primary:
    "bg-gradient-to-r from-violet-600 to-indigo-500 text-white shadow-lg shadow-violet-600/25 hover:brightness-110 hover:shadow-violet-500/40",
  outline:
    "border border-fg/15 text-fg/90 hover:border-fg/40 hover:bg-fg/5",
  ghost: "text-fg/70 hover:text-fg",
};

const sizeStyles = {
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3 text-base",
};

export default function Button({
  variant = "primary",
  size = "md",
  href,
  external = false,
  className = "",
  children,
  ...props
}) {
  const classes = cn(baseStyles, variantStyles[variant], sizeStyles[size], className);

  if (href) {
    if (external) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...props}>
          {children}
        </a>
      );
    }

    // Download links and external URLs should use a native anchor tag instead of
    // Next.js client-side routing/prefetching.
    if (props.download !== undefined || /^https?:\/\//i.test(href)) {
      return (
        <a href={href} className={classes} {...props}>
          {children}
        </a>
      );
    }

    return (
      <Link href={href} className={classes} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
