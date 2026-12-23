"use client";

type Benefit = {
  id: string;
  san_pham_id: string | null;
  ten_san_pham: string;
  anh_san_pham: string | null;
  thuong_hieu: string | null;
  don_vi_tinh: string | null;
  so_luong: number;
  so_luong_da_dat: number;
  so_luong_da_giao: number;
  so_luong_con_lai: number;
  trang_thai: boolean;
};

type AvailableProduct = {
  id: string;
  san_pham_id: string | null;
  ten_san_pham: string;
  anh_san_pham: string | null;
  so_luong: number;
  so_luong_da_dat: number;
  so_luong_da_giao: number;
  so_luong_con_lai: number;
  don_vi_tinh: string | null;
  thuong_hieu: string | null;
};

type Props = {
  benefits: Benefit[];
  products: AvailableProduct[];
  selectedIds: string[];
  selectedQuantity: number;
  productLoading: boolean;
  productError: string;
  canCreateOrder: boolean;
  orderStatus: string | null;
  onToggleProduct: (productId: string) => void;
  onToggleAll: () => void;
  onRetry: () => void;
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value);
}

function getOrderStatusLabel(status: string | null) {
  switch (status) {
    case "cho_xu_ly":
      return "Chờ xử lý";
    case "da_xac_nhan":
      return "Đã xác nhận";
    case "dang_giao":
      return "Đang giao";
    case "giao_thanh_cong":
      return "Giao thành công";
    case "da_huy":
      return "Đã hủy";
    case "tu_choi":
      return "Từ chối";
    default:
      return "Đang được xử lý";
  }
}

export default function MemberCardBenefits({
  benefits,
  products,
  selectedIds,
  selectedQuantity,
  productLoading,
  productError,
  canCreateOrder,
  orderStatus,
  onToggleProduct,
  onToggleAll,
  onRetry,
}: Props) {
  const availableIds = canCreateOrder
    ? products
        .filter((product) => Number(product.so_luong_con_lai) > 0)
        .map((product) => product.id)
    : [];

  const allSelected =
    availableIds.length > 0 &&
    availableIds.every((id) => selectedIds.includes(id));

  return (
    <section className="space-y-4">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-lg font-bold text-[#20212A]">
            Danh sách quyền lợi
          </h2>

          <p className="mt-1 text-sm text-[#9294A0]">
            Theo dõi các sản phẩm và số lượng quyền lợi được hưởng từ thẻ.
          </p>
        </div>

        <span className="w-fit rounded-full bg-[#FFF0F5] px-3 py-1.5 text-xs font-semibold text-[#D7407A]">
          {benefits.length} sản phẩm
        </span>
      </div>

      {!canCreateOrder && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-bold text-amber-800">
            Thẻ đã có đơn giao quà
          </p>

          <p className="mt-1 text-sm leading-6 text-amber-700">
            Đơn hiện tại đang ở trạng thái{" "}
            <strong>{getOrderStatusLabel(orderStatus)}</strong>. Bạn vẫn có thể
            xem toàn bộ quyền lợi, nhưng chưa thể chọn sản phẩm hoặc tạo đơn
            mới. Chức năng này sẽ được mở lại khi đơn hiện tại bị hủy hoặc từ
            chối.
          </p>
        </div>
      )}

      {benefits.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-pink-200 bg-[#FFF9FB] px-5 py-12 text-center">
          <h3 className="font-bold text-[#49343D]">
            Thẻ chưa có quyền lợi sản phẩm
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#9294A0]">
            Hiện tại chưa có sản phẩm nào được ghi nhận trong quyền lợi của thẻ
            này.
          </p>
        </div>
      ) : (
        <>
          {canCreateOrder && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FFF5F8] p-4">
              <div>
                <p className="text-sm font-bold text-[#20212A]">
                  {selectedIds.length} / {availableIds.length} sản phẩm được
                  chọn
                </p>

                <p className="mt-1 text-xs text-[#656775]">
                  Tổng số lượng quà: {formatNumber(selectedQuantity)}
                </p>
              </div>

              <button
                type="button"
                disabled={
                  productLoading ||
                  Boolean(productError) ||
                  availableIds.length === 0
                }
                onClick={onToggleAll}
                className="rounded-lg border border-[#D7407A] px-4 py-2 text-xs font-bold text-[#D7407A] transition hover:bg-[#D7407A] hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {allSelected ? "Bỏ chọn tất cả" : "Chọn tất cả"}
              </button>
            </div>
          )}

          {productLoading && canCreateOrder && (
            <div className="animate-pulse space-y-3">
              <div className="h-32 rounded-xl bg-[#F1F2F5]" />
              <div className="h-32 rounded-xl bg-[#F1F2F5]" />
            </div>
          )}

          {productError && canCreateOrder && (
            <div className="rounded-xl border border-red-100 bg-red-50 p-4">
              <p className="text-sm text-red-700">{productError}</p>

              <button
                type="button"
                onClick={onRetry}
                className="mt-3 text-sm font-semibold text-red-700 underline"
              >
                Tải lại danh sách sản phẩm
              </button>
            </div>
          )}

          <div className="space-y-3">
            {benefits.map((benefit) => {
              const availableProduct = products.find(
                (product) => product.id === benefit.id,
              );

              const availableQuantity = Number(
                availableProduct?.so_luong_con_lai ?? 0,
              );

              const canSelect =
                canCreateOrder &&
                !productLoading &&
                !productError &&
                Boolean(availableProduct) &&
                availableQuantity > 0;

              const checked = canSelect && selectedIds.includes(benefit.id);

              const remaining = Number(benefit.so_luong_con_lai || 0);

              return (
                <article
                  key={benefit.id}
                  className={`rounded-2xl border bg-white p-4 shadow-sm transition sm:p-5 ${
                    checked
                      ? "border-[#D7407A] bg-[#FFF7FA]"
                      : "border-[#E7E7EC]"
                  }`}
                >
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
                        </div>

                        <span
                          className={`h-fit w-fit shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold ${
                            remaining > 0
                              ? "bg-green-50 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {remaining > 0 ? "Còn quyền lợi" : "Đã sử dụng hết"}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        <div>
                          <p className="text-[11px] text-[#9294A0]">
                            Được hưởng
                          </p>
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

                      <div className="mt-4 border-t border-[#F1F2F5] pt-3">
                        {canCreateOrder ? (
                          <label
                            className={`flex items-center gap-2 text-sm font-semibold ${
                              canSelect
                                ? "cursor-pointer text-[#D7407A]"
                                : "cursor-not-allowed text-[#9294A0]"
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={Boolean(checked)}
                              disabled={!canSelect}
                              onChange={() => onToggleProduct(benefit.id)}
                              className="h-5 w-5 accent-[#D7407A]"
                            />

                            {productLoading
                              ? "Đang kiểm tra sản phẩm..."
                              : productError
                                ? "Chưa thể tải thông tin chọn sản phẩm"
                                : canSelect
                                  ? `Chọn nhận ${formatNumber(availableQuantity)} ${benefit.don_vi_tinh || "sản phẩm"}`
                                  : "Không còn số lượng có thể nhận"}
                          </label>
                        ) : (
                          <p className="text-sm font-medium text-[#9294A0]">
                            Chỉ xem quyền lợi — chưa thể chọn nhận sản phẩm.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
