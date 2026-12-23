import type { ReactNode } from "react";

import type { DeliveryOrder } from "./types";
import DeliveryOrderStatusBadge from "./DeliveryOrderStatusBadge";

type Props = {
  orders: DeliveryOrder[];
  loading: boolean;
};

function formatDate(value: string | Date) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function TableMessage({ children }: { children: ReactNode }) {
  return (
    <tr>
      <td colSpan={5} className="px-5 py-14 text-center text-sm text-slate-500">
        {children}
      </td>
    </tr>
  );
}

export default function DeliveryOrderTable({ orders, loading }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[850px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-3 font-semibold">Mã đơn</th>

            <th className="px-5 py-3 font-semibold">Thành viên</th>

            <th className="px-5 py-3 font-semibold">Mã vận đơn</th>

            <th className="px-5 py-3 font-semibold">Đơn vị giao hàng</th>

            <th className="px-5 py-3 font-semibold">Trạng thái</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {loading ? (
            <TableMessage>
              <div className="flex flex-col items-center gap-3">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-blue-700" />
                <span>Đang tải danh sách đơn hàng...</span>
              </div>
            </TableMessage>
          ) : orders.length === 0 ? (
            <TableMessage>
              <div>
                <p className="font-medium text-slate-700">
                  Không tìm thấy đơn hàng
                </p>

                <p className="mt-1 text-xs text-slate-500">
                  Chưa có đơn hàng phù hợp với điều kiện tìm kiếm.
                </p>
              </div>
            </TableMessage>
          ) : (
            orders.map((order) => (
              <tr key={order.id} className="transition hover:bg-slate-50/70">
                <td className="px-5 py-4">
                  <span className="font-semibold text-slate-800">
                    {order.ma_don_giao}
                  </span>

                  <p className="mt-1 text-xs text-slate-400">
                    {formatDate(order.ngay_tao)}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <p className="font-medium text-slate-700">
                    {order.ho_ten_thanh_vien || "—"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {order.so_dien_thoai_thanh_vien || "—"}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <span className="font-medium text-slate-700">
                    {order.ma_van_don || "—"}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span className="text-slate-600">
                    {order.don_vi_van_chuyen || "—"}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <DeliveryOrderStatusBadge status={order.trang_thai} />
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
