import type { AdminDeliveryOrder } from "../../components/delivery-order-types";
import {
  formatDeliveryDateTime,
  getDeliveryReceiverAddress,
} from "../../components/delivery-order-utils";

type Props = {
  order: AdminDeliveryOrder;
};

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-slate-400">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-slate-700">
        {value || "—"}
      </p>
    </div>
  );
}

export default function DeliveryOrderInformation({ order }: Props) {
  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-bold text-[#172B4D]">
          Thông tin đơn hàng
        </h2>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem label="Mã đơn giao hàng" value={order.ma_don_giao} />
          <InfoItem
            label="Ngày tạo"
            value={formatDeliveryDateTime(order.ngay_tao)}
          />
          <InfoItem
            label="Cập nhật lần cuối"
            value={formatDeliveryDateTime(order.ngay_cap_nhat)}
          />
          <InfoItem label="Mã thẻ thành viên" value={order.the_thanh_vien_id} />
          <InfoItem label="Mã thành viên" value={order.thanh_vien_id} />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-bold text-[#172B4D]">
          Thông tin thành viên
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <InfoItem label="Họ tên thành viên" value={order.ten_thanh_vien} />
          <InfoItem
            label="Số điện thoại thành viên"
            value={order.so_dien_thoai_thanh_vien || "Chưa có SĐT"}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-bold text-[#172B4D]">
          Địa chỉ giao hàng
        </h2>

        <InfoItem
          label="Địa chỉ nhận hàng"
          value={getDeliveryReceiverAddress(order) || "Chưa có địa chỉ"}
        />
      </section>
    </div>
  );
}
