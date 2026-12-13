// Small shared helpers used across the app.

// Joins class names together and drops empty / falsy values.
// Example: cn("p-4", isActive && "bg-brand") -> "p-4 bg-brand"
export function cn(...classNames) {
  return classNames.filter(Boolean).join(" ");
}

// Turns a date string (for example an ISO date from the API) into "05 Jan 2026".
export function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
