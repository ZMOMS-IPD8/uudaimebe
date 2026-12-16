import { Package, RefreshCw } from "lucide-react";

import type { MembershipTemplate } from "../types/membershipTemplate.types";
import MembershipTemplateCard from "./MembershipTemplateCard";

interface MembershipTemplateListProps {
  membershipTemplates: MembershipTemplate[];
  loading: boolean;
  error: string;
  onRetry: () => void;
}

function TemplateLoading() {
  return (
    <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-pink-100 bg-white"
        >
          <div className="aspect-[16/10] animate-pulse bg-pink-50" />

          <div className="space-y-4 p-6">
            <div className="h-5 w-2/3 animate-pulse rounded bg-pink-50" />
            <div className="h-4 w-full animate-pulse rounded bg-slate-100" />
            <div className="h-4 w-4/5 animate-pulse rounded bg-slate-100" />
            <div className="h-20 animate-pulse rounded-xl bg-pink-50" />
            <div className="h-11 animate-pulse rounded-xl bg-pink-50" />
          </div>
        </div>
      ))}
    </div>
  );
}

function TemplateError({
  error,
  onRetry,
}: {
  error: string;
  onRetry: () => void;
}) {
  return (
    <div className="mt-12 rounded-2xl border border-red-100 bg-white px-6 py-14 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
        <RefreshCw size={24} />
      </div>

      <h3 className="mt-5 text-lg font-bold text-[#28202A]">
        Không thể tải dữ liệu
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
        {error}
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#BD3269]"
      >
        <RefreshCw size={16} />
        Thử lại
      </button>
    </div>
  );
}

function TemplateEmpty() {
  return (
    <div className="mt-12 rounded-2xl border border-pink-100 bg-white px-6 py-16 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-pink-50 text-[#D7407A]">
        <Package size={28} />
      </div>

      <h3 className="mt-5 text-lg font-bold text-[#28202A]">
        Thẻ thành viên đang được cập nhật
      </h3>

      <p className="mt-2 text-sm text-slate-500">
        Thông tin các thẻ thành viên Cộng Đồng Bầu sẽ sớm được cập nhật.
      </p>
    </div>
  );
}

export default function MembershipTemplateList({
  membershipTemplates,
  loading,
  error,
  onRetry,
}: MembershipTemplateListProps) {
  return (
    <section className="container-app py-16 sm:py-20">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-[#D7407A]">
            CỘNG ĐỒNG BẦU
          </p>

          <h2 className="mt-3 text-2xl font-extrabold text-[#28202A] sm:text-3xl">
            Thẻ thành viên Cộng Đồng Bầu
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Khám phá những đặc quyền và quyền lợi dành riêng cho mẹ và bé.
          </p>
        </div>

        {!loading && !error && membershipTemplates.length > 0 && (
          <div className="inline-flex items-center gap-2 self-start rounded-full bg-pink-50 px-4 py-2 text-sm font-semibold text-[#D7407A] sm:self-auto">
            <Package size={16} />
            {membershipTemplates.length} thẻ thành viên
          </div>
        )}
      </div>

      {loading && <TemplateLoading />}

      {!loading && error && <TemplateError error={error} onRetry={onRetry} />}

      {!loading && !error && membershipTemplates.length === 0 && (
        <TemplateEmpty />
      )}

      {!loading && !error && membershipTemplates.length > 0 && (
        <div className="mt-10 grid items-stretch gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {membershipTemplates.map((template, index) => (
            <MembershipTemplateCard
              key={template.id}
              template={template}
              index={index}
            />
          ))}
        </div>
      )}
    </section>
  );
}
