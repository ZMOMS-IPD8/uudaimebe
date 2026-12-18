type Benefit = {
  id: string;
  san_pham_id: string | null;
  ten_san_pham: string;
  ma_san_pham: string | null;
  anh_san_pham: string | null;
  thuong_hieu: string | null;
  don_vi_tinh: string | null;
  so_luong: number;
  so_luong_da_dat: number;
  so_luong_da_giao: number;
  so_luong_con_lai: number;
  trang_thai: boolean;
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value);
}

export default function MemberCardBenefitItem({
  benefit,
}: {
  benefit: Benefit;
}) {
  const remaining = benefit.so_luong_con_lai;

  const status =
    remaining <= 0
      ? {
          label: "Đã sử dụng hết",
          className: "bg-gray-100 text-gray-500",
        }
      : {
          label: "Còn quyền lợi",
          className: "bg-green-50 text-green-700",
        };

  return (
    <article className="rounded-2xl border border-[#E7E7EC] bg-white p-4 shadow-sm transition hover:shadow-md sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#F1F2F5] bg-[#F8F8FA]">
          {benefit.anh_san_pham ? (
            <img
              src={benefit.anh_san_pham}
              alt={benefit.ten_san_pham}
              className="h-full w-full object-contain p-2"
            />
          ) : (
            <span className="text-2xl text-[#C8C8D0]">♡</span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-col justify-between gap-2 sm:flex-row">
            <div>
              <h3 className="font-bold text-[#20212A]">
                {benefit.ten_san_pham}
              </h3>

              {benefit.thuong_hieu && (
                <p className="mt-1 text-xs text-[#9294A0]">
                  Thương hiệu: {benefit.thuong_hieu}
                </p>
              )}

              {benefit.ma_san_pham && (
                <p className="mt-1 text-xs text-[#9294A0]">
                  Mã sản phẩm: {benefit.ma_san_pham}
                </p>
              )}
            </div>

            <span
              className={`h-fit w-fit shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${status.className}`}
            >
              {status.label}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div>
              <p className="text-[11px] text-[#9294A0]">Được hưởng</p>
              <p className="mt-1 text-sm font-bold text-[#20212A]">
                {formatNumber(benefit.so_luong)}{" "}
                {benefit.don_vi_tinh || "sản phẩm"}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-[#9294A0]">Đã đặt</p>
              <p className="mt-1 text-sm font-bold text-[#3478D4]">
                {formatNumber(benefit.so_luong_da_dat)}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-[#9294A0]">Đã giao</p>
              <p className="mt-1 text-sm font-bold text-[#15966A]">
                {formatNumber(benefit.so_luong_da_giao)}
              </p>
            </div>

            <div>
              <p className="text-[11px] text-[#9294A0]">Còn lại</p>
              <p className="mt-1 text-sm font-bold text-[#D7407A]">
                {formatNumber(remaining)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
