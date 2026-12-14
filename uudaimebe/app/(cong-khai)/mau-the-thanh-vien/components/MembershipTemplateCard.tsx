import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, Gift } from "lucide-react";

import type { MembershipTemplate } from "../types/membershipTemplate.types";

interface MembershipTemplateCardProps {
  template: MembershipTemplate;
  index: number;
}

function parsePrice(value: string | number | null | undefined): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const amount = Number(value);

  if (!Number.isSafeInteger(amount) || amount < 0) {
    return null;
  }

  return amount;
}

function formatCurrency(value: string | number | null | undefined): string {
  const amount = parsePrice(value);

  if (amount === null) {
    return "Liên hệ";
  }

  return `${new Intl.NumberFormat("vi-VN").format(amount)} ₫`;
}

export default function MembershipTemplateCard({
  template,
  index,
}: MembershipTemplateCardProps) {
  const image = template.anh_bia || template.anh_goi;

  const listedPrice = parsePrice(template.gia_niem_yet);
  const sellingPrice = parsePrice(template.gia_ban);

  const hasDiscount =
    listedPrice !== null && sellingPrice !== null && listedPrice > sellingPrice;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D7407A]/30 hover:shadow-lg">
      {/* TEMPLATE IMAGE */}
      <div className="relative aspect-[16/10] overflow-hidden bg-pink-50">
        {image ? (
          <Image
            src={image}
            alt={template.ten_goi}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#D7407A]">
            <Gift size={48} strokeWidth={1.2} />
          </div>
        )}

        <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-[#D7407A] shadow-sm backdrop-blur">
          Mẫu thẻ thành viên
        </span>

        <span className="absolute bottom-3 right-3 flex h-8 min-w-8 items-center justify-center rounded-lg bg-white/95 px-2 text-xs font-bold text-[#D7407A] shadow-sm">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>

      {/* TEMPLATE CONTENT */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold leading-snug text-[#28202A] transition-colors group-hover:text-[#D7407A]">
          {template.ten_goi}
        </h3>

        <p className="mt-2 line-clamp-3 min-h-[60px] text-sm leading-6 text-slate-500">
          {template.mo_ta ||
            "Khám phá những quyền lợi và ưu đãi dành riêng cho mẹ và bé."}
        </p>

        {/* PRICE */}
        <div className="mt-5 rounded-xl bg-pink-50/70 p-4">
          {hasDiscount && (
            <p className="text-sm text-slate-400 line-through">
              {formatCurrency(template.gia_niem_yet)}
            </p>
          )}

          <p className="mt-1 text-xs font-medium text-slate-500">Giá bán</p>

          <p className="mt-1 text-2xl font-extrabold text-[#D7407A]">
            {formatCurrency(template.gia_ban)}
          </p>
        </div>

        {/* DURATION */}
        {template.thoi_han_ngay !== null && (
          <div className="mt-4 flex items-center gap-2 border-t border-pink-100 pt-4 text-sm text-slate-500">
            <CalendarDays size={16} className="shrink-0 text-[#D7407A]" />

            <span>
              Thời hạn:{" "}
              <strong className="font-semibold text-[#28202A]">
                {template.thoi_han_ngay} ngày
              </strong>
            </span>
          </div>
        )}

        {/* DETAIL BUTTON */}
        <Link
          href={`/mau-the-thanh-vien/${template.slug}`}
          className="mt-auto inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#BD3269]"
        >
          Xem chi tiết mẫu thẻ
          <ArrowRight
            size={16}
            className="transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>
    </article>
  );
}
