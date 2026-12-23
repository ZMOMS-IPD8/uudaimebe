import Link from "next/link";

type Props = {
  tenThe: string;
  anhThe: string | null;
  anhBia: string | null;
  soLuongQuyenLoi: number;
  trangThai: string;
};

function getCardStatus(status: string) {
  switch (status) {
    case "da_kich_hoat":
      return {
        label: "Đã kích hoạt",
        className: "bg-green-50 text-green-700",
      };
    case "chua_kich_hoat":
      return {
        label: "Chưa kích hoạt",
        className: "bg-amber-50 text-amber-700",
      };
    case "da_huy":
      return {
        label: "Đã hủy",
        className: "bg-red-50 text-red-700",
      };
    default:
      return {
        label: "Không xác định",
        className: "bg-gray-100 text-gray-600",
      };
  }
}

export default function MemberCardHeader({
  tenThe,
  anhThe,
  anhBia,
  soLuongQuyenLoi,
  trangThai,
}: Props) {
  const cardStatus = getCardStatus(trangThai);
  const image = anhBia || anhThe;

  return (
    <>
      <section>
        <Link
          href="/thanh-vien/the-thanh-vien"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#9294A0] transition hover:text-[#D7407A]"
        >
          <span>←</span>
          Quay lại danh sách thẻ
        </Link>

        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#D7407A]">
            CỘNG ĐỒNG BẦU
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-[#20212A]">
            Chi tiết thẻ thành viên
          </h1>

          <p className="mt-2 text-sm text-[#656775]">
            Theo dõi quyền lợi và lựa chọn quà tặng được nhận từ thẻ.
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#E7E7EC] bg-white shadow-sm">
        <div className="bg-[#FFF5F8] p-3 sm:p-5">
          {image ? (
            <div className="overflow-hidden rounded-xl">
              <img
                src={image}
                alt={tenThe}
                className="block h-auto max-h-[420px] w-full object-contain"
              />
            </div>
          ) : (
            <div className="flex aspect-[16/9] items-center justify-center rounded-xl bg-[#FCEBF2] text-sm text-[#9294A0]">
              Chưa có hình ảnh thẻ
            </div>
          )}
        </div>

        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <h2 className="text-lg font-bold text-[#20212A]">{tenThe}</h2>

            <p className="mt-1 text-sm text-[#9294A0]">
              {soLuongQuyenLoi} quyền lợi sản phẩm
            </p>
          </div>

          <span
            className={`inline-flex w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${cardStatus.className}`}
          >
            {cardStatus.label}
          </span>
        </div>
      </section>
    </>
  );
}
