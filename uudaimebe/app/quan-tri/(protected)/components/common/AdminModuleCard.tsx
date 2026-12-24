import Link from "next/link";
import type { ReactNode } from "react";

type Props = {
  title: string;
  description: string;
  href: string;
  icon: ReactNode;
  count?: string | number;
};

export default function AdminModuleCard({
  title,
  description,
  href,
  icon,
  count,
}: Props) {
  return (
    <Link
      href={href}
      className="group flex min-h-[160px] flex-col rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#F1B5CC] hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FCE7EF] text-[#D7407A] transition-colors group-hover:bg-[#F9D6E4]">
          {icon}
        </div>

        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-slate-300 transition-all group-hover:translate-x-1 group-hover:text-[#D7407A]"
        >
          <path d="M7 17 17 7M7 7h10v10" />
        </svg>
      </div>

      <div className="mt-5">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-[#172B4D]">{title}</h3>

          {count !== undefined && (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
              {count}
            </span>
          )}
        </div>

        <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      </div>
    </Link>
  );
}
