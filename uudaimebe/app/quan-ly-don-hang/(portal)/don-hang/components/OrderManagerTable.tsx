import type { ReactNode } from "react";

import type { OrderManagerOrder } from "./types";
import { ORDER_MANAGER_STATUSES } from "./types";

type Props = {
  orders: OrderManagerOrder[];
  loading: boolean;
  onViewDetail: (orderId: string) => void;
};

function formatDate(value: string | Date | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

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
      <td colSpan={6} className="px-5 py-14 text-center text-sm text-slate-500">
        {children}
      </td>
    </tr>
  );
}

function StatusBadge({ status }: { status: string }) {
  const item = ORDER_MANAGER_STATUSES.find((option) => option.value === status);

  return (
    <span
      className={`inline-flex h-7 min-w-[132px] items-center justify-center whitespace-nowrap rounded-full px-3 text-xs font-semibold ring-1 ring-inset ${
        item?.style ?? "bg-slate-100 text-slate-600 ring-slate-200"
      }`}
    >
      {item?.label ?? status ?? "Không xác định"}
    </span>
  );
}

export default function OrderManagerTable({
  orders,
  loading,
  onViewDetail,
}: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1050px] text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-5 py-3 font-semibold">Mã đơn</th>
            <th className="px-5 py-3 font-semibold">Người nhận</th>
            <th className="px-5 py-3 font-semibold">Sản phẩm</th>
            <th className="px-5 py-3 font-semibold">Mã vận đơn</th>
            <th className="px-5 py-3 font-semibold">Đơn vị giao hàng</th>
            <th className="px-5 py-3 font-semibold">Trạng thái</th>
            <th className="px-5 py-3 text-right font-semibold">Thao tác</th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {loading ? (
            <TableMessage>
              <div className="flex flex-col items-center gap-3">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-[#d7407a]" />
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
              <tr
                key={order.id}
                className="transition-colors hover:bg-slate-50/70"
              >
                <td className="px-5 py-4">
                  <span className="font-semibold text-slate-800">
                    {order.ma_don_giao}
                  </span>

                  <p className="mt-1 whitespace-nowrap text-xs text-slate-400">
                    {formatDate(order.ngay_tao)}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <p className="font-medium text-slate-700">
                    {order.ten_nguoi_nhan || "—"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {order.so_dien_thoai_nhan || "—"}
                  </p>
                </td>

                <td className="px-5 py-4">
                  <p className="font-medium text-slate-700">
                    {order.tong_so_san_pham} loại
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {order.tong_so_luong} sản phẩm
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
                  <StatusBadge status={order.trang_thai} />
                </td>

                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => onViewDetail(order.id)}
                    className="whitespace-nowrap rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#d7407a] hover:bg-pink-50 hover:text-[#c33169]"
                  >
                    Chi tiết
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
