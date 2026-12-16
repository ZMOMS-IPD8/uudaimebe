import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Gift, MessageCircle } from "lucide-react";

import type { MembershipTemplate } from "../types/membershipTemplate.types";

interface MembershipTemplateCardProps {
  template: MembershipTemplate;
  index: number;
}

const ZALO_OA_URL =
  process.env.NEXT_PUBLIC_ZMOMS_ZALO_OA_URL || "https://zalo.me";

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
  // Chuẩn hóa hình ảnh và nội dung thay thế.
  const image =
    typeof template.anh_bia === "string" && template.anh_bia.trim()
      ? template.anh_bia.trim()
      : typeof template.anh_the === "string" && template.anh_the.trim()
        ? template.anh_the.trim()
        : null;

  const templateName =
    typeof template.ten_the === "string" && template.ten_the.trim()
      ? template.ten_the.trim()
      : "Thẻ thành viên Cộng Đồng Bầu";

  const imageAlt = `Hình ảnh ${templateName}`;

  const listedPrice = parsePrice(template.gia_niem_yet);
  const sellingPrice = parsePrice(template.gia_ban);

  const hasDiscount =
    listedPrice !== null && sellingPrice !== null && listedPrice > sellingPrice;

  const detailUrl = `/mau-the-thanh-vien/${encodeURIComponent(template.slug)}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-[#D7407A]/30 hover:shadow-lg">
      {/* IMAGE */}
      <Link
        href={detailUrl}
        aria-label={`Xem chi tiết ${templateName}`}
        className="relative block aspect-[16/10] overflow-hidden bg-pink-50"
      >
        {image ? (
          <Image
            src={image}
            alt={imageAlt}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div
            className="flex h-full items-center justify-center text-[#D7407A]"
            role="img"
            aria-label={`Chưa có hình ảnh ${templateName}`}
          >
            <Gift size={48} strokeWidth={1.2} aria-hidden="true" />
          </div>
        )}

        <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-[#D7407A] shadow-sm backdrop-blur">
          Mẫu thẻ thành viên
        </span>

        <span className="absolute bottom-3 right-3 flex h-8 min-w-8 items-center justify-center rounded-lg bg-white/95 px-2 text-xs font-bold text-[#D7407A] shadow-sm">
          {String(index + 1).padStart(2, "0")}
        </span>
      </Link>

      {/* CONTENT */}
      <div className="flex flex-1 flex-col p-5">
        <Link href={detailUrl} className="group/title">
          <h3 className="text-lg font-bold leading-snug text-[#28202A] transition-colors group-hover/title:text-[#D7407A]">
            {templateName}
          </h3>

          <p className="mt-2 line-clamp-3 min-h-[60px] text-sm leading-6 text-slate-500">
            {template.mo_ta?.trim() ||
              "Khám phá những quyền lợi và ưu đãi dành riêng cho mẹ và bé."}
          </p>

          <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#D7407A]">
            Xem thông tin chi tiết
            <ArrowRight size={13} aria-hidden="true" />
          </span>
        </Link>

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

          {hasDiscount && listedPrice !== null && sellingPrice !== null && (
            <p className="mt-1 text-xs font-semibold text-green-600">
              Tiết kiệm {formatCurrency(listedPrice - sellingPrice)}
            </p>
          )}
        </div>

        {/* CONTACT ZALO */}
        <a
          href={ZALO_OA_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Liên hệ mua ${templateName} qua Zalo`}
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#BD3269]"
        >
          <MessageCircle size={17} aria-hidden="true" />
          Liên hệ mua thẻ
          <ArrowRight size={16} aria-hidden="true" />
        </a>

        <p className="mt-2 text-center text-xs leading-5 text-slate-400">
          Hỗ trợ tư vấn mua và hướng dẫn kích hoạt thẻ
        </p>
      </div>
    </article>
  );
}
