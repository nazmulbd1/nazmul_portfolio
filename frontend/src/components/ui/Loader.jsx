import { cn } from "@/lib/utils";

// Small spinning loader, used while data is being fetched from the backend.
export default function Loader({ label = "Loading...", className = "" }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3", className)}>
      <span className="border-t-brand h-8 w-8 animate-spin rounded-full border-2 border-fg/15" />
      {label ? <p className="text-sm text-fg/55">{label}</p> : null}
    </div>
  );
}
