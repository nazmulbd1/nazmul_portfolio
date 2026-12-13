"use client";

import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";

// Fades and slides its children into view the first time they are scrolled to.
export default function Reveal({ children, delay = 0, className = "" }) {
  const { ref, isInView } = useInView();

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        "transition-all duration-700 ease-out",
        isInView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0",
        className,
      )}
    >
      {children}
    </div>
  );
}
