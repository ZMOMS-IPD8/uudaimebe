import type { AdminDeliveryOrder } from "../../components/delivery-order-types";
import { formatDeliveryDateTime } from "../../components/delivery-order-utils";

type TimelineItem = {
  title: string;
  date: string | null;
  description: string;
  status: "done" | "pending" | "failed";
};

type Props = {
  order: AdminDeliveryOrder;
};

export default function DeliveryOrderTimeline({ order }: Props) {
  const items: TimelineItem[] = [
    {
      title: "Đơn hàng được tạo",
      date: order.ngay_tao,
      description: "Đơn hàng được ghi nhận trên hệ thống.",
      status: "done",
    },
    {
      title: "Đơn hàng được xác nhận",
      date: order.ngay_xac_nhan,
      description: "Quản lý đơn hàng đã xác nhận đơn hợp lệ.",
      status: order.ngay_xac_nhan ? "done" : "pending",
    },
    {
      title: "Đơn hàng được gửi đi",
      date: order.ngay_gui_hang,
      description: order.ma_van_don
        ? `Mã vận đơn: ${order.ma_van_don}`
        : "Đơn hàng chưa được bàn giao cho đơn vị vận chuyển.",
      status: order.ngay_gui_hang ? "done" : "pending",
    },
    {
      title:
        order.trang_thai === "da_huy"
          ? "Giao hàng không thành công"
          : order.trang_thai === "giao_thanh_cong"
            ? "Giao hàng thành công"
            : order.trang_thai === "tu_choi"
              ? "Đơn hàng bị từ chối"
              : "Kết quả giao hàng",
      date: order.ngay_giao_thanh_cong || order.ngay_huy || order.ngay_tu_choi,
      description:
        order.ly_do_huy ||
        order.ly_do_tu_choi ||
        (order.ngay_giao_thanh_cong
          ? "Đơn hàng đã được giao thành công."
          : "Chưa có kết quả cuối cùng."),
      status:
        order.trang_thai === "da_huy" || order.trang_thai === "tu_choi"
          ? "failed"
          : order.trang_thai === "giao_thanh_cong"
            ? "done"
            : "pending",
    },
  ];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-bold text-[#172B4D]">
        Lịch sử xử lý đơn hàng
      </h2>

      <div className="mt-5 space-y-5">
        {items.map((item, index) => (
          <div key={item.title} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  item.status === "done"
                    ? "bg-emerald-100 text-emerald-700"
                    : item.status === "failed"
                      ? "bg-rose-100 text-rose-700"
                      : "bg-slate-100 text-slate-400"
                }`}
              >
                {item.status === "done"
                  ? "✓"
                  : item.status === "failed"
                    ? "!"
                    : index + 1}
              </span>

              {index !== items.length - 1 && (
                <span className="mt-1 min-h-8 w-px flex-1 bg-slate-200" />
              )}
            </div>

            <div className="min-w-0 flex-1 pb-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-800">
                  {item.title}
                </p>
                <span className="text-xs text-slate-400">
                  {formatDeliveryDateTime(item.date)}
                </span>
              </div>

              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {item.description}
              </p>
            </div>
          </div>
        ))}
      </div>

      {order.trang_thai === "tu_choi" && order.ly_do_tu_choi && (
        <div className="mt-4 rounded-xl bg-rose-50 p-4">
          <p className="text-xs font-semibold text-rose-700">Lý do từ chối</p>
          <p className="mt-1 text-sm text-rose-700">{order.ly_do_tu_choi}</p>
        </div>
      )}
    </section>
  );
}
