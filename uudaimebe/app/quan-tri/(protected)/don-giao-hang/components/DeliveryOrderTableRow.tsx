import Link from "next/link";

import DeliveryOrderStatusBadge from "./DeliveryOrderStatusBadge";
import type { AdminDeliveryOrder } from "./delivery-order-types";
import {
  formatDeliveryDateTime,
  getDeliveryReceiverAddress,
} from "./delivery-order-utils";

type Props = {
  order: AdminDeliveryOrder;
};

export default function DeliveryOrderTableRow({ order }: Props) {
  return (
    <tr className="transition hover:bg-slate-50/80">
      <td className="px-5 py-4">
        <Link
          href={`/quan-tri/don-giao-hang/${order.id}`}
          className="font-semibold text-[#D7407A] hover:underline"
        >
          {order.ma_don_giao}
        </Link>
        <p className="mt-1 text-xs text-slate-400">
          {formatDeliveryDateTime(order.ngay_tao)}
        </p>
      </td>

      <td className="px-5 py-4">
        <p className="font-medium text-slate-800">
          {order.ten_thanh_vien || "Chưa có tên"}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {order.so_dien_thoai_thanh_vien || "Chưa có SĐT"}
        </p>
      </td>

      <td className="max-w-[260px] px-5 py-4">
        <p className="line-clamp-2 text-sm text-slate-600">
          {getDeliveryReceiverAddress(order) || "Chưa có địa chỉ"}
        </p>
      </td>

      <td className="px-5 py-4">
        <DeliveryOrderStatusBadge status={order.trang_thai} />
      </td>

      <td className="px-5 py-4">
        <p className="text-sm text-slate-700">
          {order.don_vi_van_chuyen || "Chưa cập nhật"}
        </p>
        <p className="mt-1 text-xs text-slate-400">
          {order.ma_van_don || "Chưa có mã vận đơn"}
        </p>
      </td>

      <td className="px-5 py-4 text-right">
        <Link
          href={`/quan-tri/don-giao-hang/${order.id}`}
          className="inline-flex h-9 items-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 transition hover:border-[#D7407A] hover:text-[#D7407A]"
        >
          Chi tiết
        </Link>
      </td>
    </tr>
  );
}
