import type { ReactNode } from "react";
import Link from "next/link";

type Props = {
  title: string;
  description?: string;
  breadcrumb?: string;
  actions?: ReactNode;
};

export default function AdminPageHeader({
  title,
  description,
  breadcrumb,
  actions,
}: Props) {
  return (
    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="min-w-0">
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
          <Link
            href="/quan-tri/dashboard"
            className="font-semibold text-slate-500 transition-colors hover:text-[#D7407A]"
          >
            Cộng Đồng Bầu
          </Link>

          {breadcrumb && (
            <>
              <span className="text-slate-300">/</span>
              <span className="font-medium text-slate-500">{breadcrumb}</span>
            </>
          )}
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-[#172B4D] sm:text-3xl">
          {title}
        </h1>

        {description && (
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-500">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </div>
  );
}
