import type { AdminDeliveryOrderDetail } from "../../components/delivery-order-types";

type Props = {
  items: AdminDeliveryOrderDetail[];
};

export default function DeliveryOrderItems({ items }: Props) {
  const totalQuantity = items.reduce((total, item) => total + item.so_luong, 0);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-[#172B4D]">
            Sản phẩm trong đơn
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Thông tin được lưu tại thời điểm đặt hàng
          </p>
        </div>

        <span className="rounded-full bg-pink-50 px-3 py-1 text-xs font-semibold text-[#D7407A]">
          {items.length} sản phẩm · {totalQuantity} sản phẩm/đơn vị
        </span>
      </div>

      {items.length === 0 ? (
        <div className="mt-5 rounded-xl bg-slate-50 px-4 py-10 text-center text-sm text-slate-400">
          Đơn hàng chưa có chi tiết sản phẩm.
        </div>
      ) : (
        <div className="mt-5 divide-y divide-slate-100">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                {item.anh_san_pham_luu ? (
                  <img
                    src={item.anh_san_pham_luu}
                    alt={item.ten_san_pham_luu}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-7 w-7 text-slate-300"
                  >
                    <rect x="3" y="3" width="18" height="18" rx="2" />
                    <circle cx="8.5" cy="8.5" r="1.5" />
                    <path d="m21 15-5-5L5 21" />
                  </svg>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-semibold text-slate-800">
                  {item.ten_san_pham_luu}
                </p>
                {item.ma_san_pham_luu && (
                  <p className="mt-1 text-xs text-slate-400">
                    Mã sản phẩm: {item.ma_san_pham_luu}
                  </p>
                )}
              </div>

              <div className="shrink-0 text-right">
                <p className="text-xs text-slate-400">Số lượng</p>
                <p className="mt-1 text-sm font-bold text-[#172B4D]">
                  × {item.so_luong}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
