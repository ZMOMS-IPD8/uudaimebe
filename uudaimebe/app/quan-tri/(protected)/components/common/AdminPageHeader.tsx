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
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
          <Link href="/quan-tri" className="hover:text-[#D7407A]">
            Quản trị
          </Link>

          {breadcrumb && (
            <>
              <span>/</span>
              <span className="text-slate-500">{breadcrumb}</span>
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
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </div>
  );
}
