import type { AdminMemberCard } from "../../components/member-types";

import {
  formatMemberDate,
  getMemberCardStatus,
} from "../../components/member-utils";

type Props = {
  cards: AdminMemberCard[];
};

export default function MemberCards({ cards }: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <h2 className="font-bold text-[#172B4D]">Thẻ thành viên</h2>
        <p className="mt-1 text-xs text-slate-400">
          Danh sách thẻ đã được cấp cho thành viên
        </p>
      </div>

      {cards.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm font-semibold text-[#172B4D]">
            Chưa có thẻ thành viên
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Thành viên chưa được cấp thẻ trong hệ thống.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100">
          {cards.map((card) => (
            <div
              key={card.id}
              className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
            >
              <div className="min-w-0">
                <p className="font-semibold text-[#172B4D]">
                  {card.ten_mau_the_luu || card.ten_the || "Thẻ thành viên"}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Ngày tạo: {formatMemberDate(card.ngay_tao)}
                </p>
              </div>

              <div className="text-right">
                <span
                  className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                    card.trang_thai === "da_kich_hoat"
                      ? "bg-emerald-50 text-emerald-700"
                      : card.trang_thai === "da_huy"
                        ? "bg-rose-50 text-rose-700"
                        : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {getMemberCardStatus(card.trang_thai)}
                </span>
                <p className="mt-2 text-xs text-slate-400">
                  Kích hoạt: {formatMemberDate(card.ngay_kich_hoat)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
