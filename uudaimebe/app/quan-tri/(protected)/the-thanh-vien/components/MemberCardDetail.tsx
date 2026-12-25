"use client";

import AdminStatusBadge from "../../components/common/AdminStatusBadge";

import type { AdminMemberCard } from "./member-card-types";
import {
  formatDate,
  getMemberCardStatusLabel,
  getMemberCardStatusStyle,
} from "./member-card-utils";

type Props = {
  card: AdminMemberCard;
  loading: boolean;
  onCancel: () => void;
  onClose: () => void;
};

export default function MemberCardDetail({
  card,
  loading,
  onCancel,
  onClose,
}: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-5">
        <div>
          <p className="text-xs font-semibold text-[#D7407A]">THÔNG TIN THẺ</p>
          <h2 className="mt-1 text-lg font-bold text-[#172B4D]">
            Chi tiết thẻ thành viên
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng chi tiết"
          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-4 w-4"
          >
            <path d="m18 6-12 12M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="space-y-6 p-5">
        <div className="rounded-xl border border-pink-100 bg-pink-50/50 p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-slate-500">Tên thẻ</p>
              <h3 className="mt-1 text-base font-bold text-[#172B4D]">
                {card.ten_mau_the_luu || card.ten_the || "Chưa có tên thẻ"}
              </h3>
            </div>

            <AdminStatusBadge
              label={getMemberCardStatusLabel(card.trang_thai)}
              className={getMemberCardStatusStyle(card.trang_thai)}
            />
          </div>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold text-[#172B4D]">
            Thông tin thành viên
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <Info label="Họ và tên" value={card.ho_ten} />
            <Info
              label="Số điện thoại"
              value={card.so_dien_thoai || "Chưa cập nhật"}
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-5">
          <h3 className="mb-3 text-sm font-bold text-[#172B4D]">
            Thông tin kích hoạt
          </h3>

          <div className="grid gap-4 sm:grid-cols-2">
            <Info
              label="Người kích hoạt"
              value={card.ten_nguoi_kich_hoat || "Chưa có thông tin"}
            />
            <Info
              label="Ngày kích hoạt"
              value={formatDate(card.ngay_kich_hoat)}
            />
            <Info label="Ngày tạo thẻ" value={formatDate(card.ngay_tao)} />
          </div>
        </div>

        {card.trang_thai !== "da_huy" && (
          <div className="border-t border-slate-100 pt-5">
            <div className="rounded-xl border border-rose-100 bg-rose-50/50 p-4">
              <p className="text-sm font-semibold text-rose-700">
                Hủy thẻ thành viên
              </p>
              <p className="mt-1 text-xs leading-relaxed text-rose-600">
                Thao tác này sẽ chuyển trạng thái thẻ thành Đã hủy. Hãy kiểm tra
                kỹ trước khi thực hiện.
              </p>

              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="mt-3 rounded-xl border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-50"
              >
                Hủy thẻ
              </button>
            </div>
          </div>
        )}

        {card.trang_thai === "da_huy" && (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-sm font-semibold text-slate-700">
              Thẻ này đã được hủy
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Không thể thực hiện thao tác hủy lần nữa.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-slate-700">
        {value}
      </p>
    </div>
  );
}
