import type { AdminDeliveryOrder } from "../../components/delivery-order-types";

type Props = {
  order: AdminDeliveryOrder;
  onEdit: () => void;
};

export default function DeliveryOrderShipping({ order, onEdit }: Props) {
  const canEdit = order.trang_thai === "dang_giao";

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[#172B4D]">
          Thông tin vận chuyển
        </h2>

        {canEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="h-9 rounded-lg border border-[#D7407A] px-3 text-xs font-semibold text-[#D7407A] transition hover:bg-pink-50"
          >
            Cập nhật vận chuyển
          </button>
        )}
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <p className="text-xs text-slate-400">Đơn vị vận chuyển</p>
          <p className="mt-1 text-sm font-semibold text-slate-700">
            {order.don_vi_van_chuyen || "Chưa cập nhật"}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-400">Mã vận đơn</p>
          <p className="mt-1 break-all text-sm font-semibold text-slate-700">
            {order.ma_van_don || "Chưa cập nhật"}
          </p>
        </div>

        <div className="sm:col-span-2">
          <p className="text-xs text-slate-400">Ghi chú giao hàng</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
            {order.ghi_chu_giao_hang || "Không có ghi chú"}
          </p>
        </div>

        <div className="sm:col-span-2">
          <p className="text-xs text-slate-400">Ghi chú nội bộ</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">
            {order.ghi_chu_noi_bo || "Không có ghi chú"}
          </p>
        </div>
      </div>

      {!canEdit && (
        <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-500">
          Chỉ có thể cập nhật thông tin vận chuyển khi đơn hàng đang giao.
        </p>
      )}
    </section>
  );
}
