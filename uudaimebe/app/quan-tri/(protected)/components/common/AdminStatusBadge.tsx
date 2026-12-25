type Props = {
  label: string;
  active?: boolean;
  variant?: "dot" | "solid";
  className?: string;
};

export default function AdminStatusBadge({
  label,
  active,
  variant = "solid",
  className = "",
}: Props) {
  const statusClass =
    active === undefined
      ? "bg-slate-50 text-slate-700 ring-slate-200"
      : active
        ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
        : "bg-rose-50 text-rose-700 ring-rose-200";

  const dotClass =
    active === undefined
      ? "bg-slate-500"
      : active
        ? "bg-emerald-500"
        : "bg-rose-500";

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
        variant === "solid" ? `ring-1 ring-inset ${statusClass}` : statusClass
      } ${className}`}
    >
      {variant === "dot" && (
        <span className={`mr-1.5 h-1.5 w-1.5 rounded-full ${dotClass}`} />
      )}
      {label}
    </span>
  );
}
