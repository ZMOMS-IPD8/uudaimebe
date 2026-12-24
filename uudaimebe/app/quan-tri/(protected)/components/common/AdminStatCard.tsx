import type { ReactNode } from "react";

type Props = {
  title: string;
  value: string | number;
  description?: string;
  icon: ReactNode;
  loading?: boolean;
  trend?: {
    value: string;
    label: string;
    positive?: boolean;
  };
};

export default function AdminStatCard({
  title,
  value,
  description,
  icon,
  loading = false,
  trend,
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>

          <p className="mt-3 text-2xl font-bold tracking-tight text-[#172B4D] sm:text-3xl">
            {loading ? (
              <span className="inline-block h-8 w-20 animate-pulse rounded-lg bg-slate-100" />
            ) : (
              value
            )}
          </p>
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FCE7EF] text-[#D7407A]">
          {icon}
        </div>
      </div>

      {(description || trend) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
          {trend && (
            <span
              className={`font-semibold ${
                trend.positive ? "text-emerald-600" : "text-rose-600"
              }`}
            >
              {trend.value}
            </span>
          )}

          <span className="text-slate-400">{trend?.label || description}</span>
        </div>
      )}
    </div>
  );
}
