export const metadata = {
  title: "Địa chỉ nhận hàng | Ưu Đãi Mẹ Bé",
};

export default function MemberAddressPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#D7407A]">
          CỘNG ĐỒNG BẦU
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#20212A]">
          Địa chỉ nhận hàng
        </h1>

        <p className="mt-2 text-sm text-[#656775]">
          Quản lý thông tin địa chỉ nhận quà và sản phẩm của bạn.
        </p>
      </div>

      <div className="rounded-2xl border border-dashed border-[#E7E7EC] bg-white px-5 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0F5] text-3xl text-[#D7407A]">
          ♡
        </div>

        <h2 className="mt-5 font-bold text-[#20212A]">
          Tính năng đang được hoàn thiện
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#9294A0]">
          Chức năng quản lý địa chỉ nhận hàng sẽ sớm được cập nhật.
        </p>
      </div>
    </div>
  );
}
