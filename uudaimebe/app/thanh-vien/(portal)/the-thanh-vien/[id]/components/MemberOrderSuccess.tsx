type CreatedOrder = {
  id: string;
  ma_don_giao: string;
  trang_thai: string;
  tong_so_san_pham: number;
  ngay_tao: string;
};

type Props = {
  order: CreatedOrder;
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value);
}

export default function MemberOrderSuccess({ order }: Props) {
  return (
    <div className="rounded-2xl border border-green-100 bg-green-50 p-5">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700">
        ✓
      </div>

      <h3 className="mt-4 text-lg font-bold text-green-800">
        Đã gửi yêu cầu nhận quà thành công
      </h3>

      <p className="mt-2 text-sm leading-6 text-green-700">
        Đơn giao quà của bạn đã được tiếp nhận. Vui lòng theo dõi trạng thái xử
        lý đơn hàng trên hệ thống.
      </p>

      <div className="mt-4 rounded-xl bg-white p-4">
        <p className="text-xs text-[#9294A0]">Mã đơn giao quà</p>
        <p className="mt-1 font-bold text-[#20212A]">{order.ma_don_giao}</p>

        <p className="mt-3 text-xs text-[#9294A0]">Trạng thái</p>
        <p className="mt-1 text-sm font-semibold text-amber-700">Chờ xử lý</p>

        <p className="mt-3 text-xs text-[#9294A0]">Số loại sản phẩm đã chọn</p>
        <p className="mt-1 text-sm font-semibold text-[#20212A]">
          {formatNumber(order.tong_so_san_pham)} sản phẩm
        </p>
      </div>
    </div>
  );
}
