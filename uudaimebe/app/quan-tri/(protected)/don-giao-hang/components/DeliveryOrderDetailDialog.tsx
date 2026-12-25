"use client";

import Link from "next/link";

import DeliveryOrderStatusBadge from "./DeliveryOrderStatusBadge";
import type { AdminDeliveryOrder } from "./delivery-order-types";
import {
  formatDeliveryDateTime,
  getDeliveryReceiverAddress,
} from "./delivery-order-utils";

type Props = {
  order: AdminDeliveryOrder | null;
  onClose: () => void;
};

export default function DeliveryOrderDetailDialog({ order, onClose }: Props) {
  if (!order) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 p-5">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Chi tiết đơn giao hàng
            </p>
            <h2 className="mt-1 text-lg font-bold text-[#172B4D]">
              {order.ma_don_giao}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            ✕
          </button>
        </div>

        <div className="space-y-5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <DeliveryOrderStatusBadge status={order.trang_thai} />
            <span className="text-xs text-slate-400">
              Tạo lúc {formatDeliveryDateTime(order.ngay_tao)}
            </span>
          </div>

          <section>
            <h3 className="mb-3 text-sm font-bold text-slate-800">
              Thông tin thành viên
            </h3>
            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-400">Họ tên</p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {order.ten_thanh_vien}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Số điện thoại</p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {order.so_dien_thoai_thanh_vien || "—"}
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-sm font-bold text-slate-800">
              Thông tin người nhận
            </h3>
            <div className="space-y-3 rounded-xl bg-slate-50 p-4">
              <div>
                <p className="text-xs text-slate-400">Người nhận</p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {order.ten_nguoi_nhan}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Số điện thoại</p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {order.so_dien_thoai_nhan}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Địa chỉ</p>
                <p className="mt-1 text-sm leading-relaxed text-slate-700">
                  {getDeliveryReceiverAddress(order) || "—"}
                </p>
              </div>
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-sm font-bold text-slate-800">
              Thông tin vận chuyển
            </h3>
            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-400">Đơn vị vận chuyển</p>
                <p className="mt-1 text-sm font-medium text-slate-700">
                  {order.don_vi_van_chuyen || "Chưa cập nhật"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Mã vận đơn</p>
                <p className="mt-1 break-all text-sm font-medium text-slate-700">
                  {order.ma_van_don || "Chưa cập nhật"}
                </p>
              </div>
            </div>
          </section>
        </div>

        <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 p-5">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            Đóng
          </button>
          <Link
            href={`/quan-tri/don-giao-hang/${order.id}`}
            className="inline-flex h-10 items-center rounded-xl bg-[#D7407A] px-4 text-sm font-semibold text-white hover:bg-[#BD3268]"
          >
            Xem đầy đủ
          </Link>
        </div>
      </div>
    </div>
  );
}
