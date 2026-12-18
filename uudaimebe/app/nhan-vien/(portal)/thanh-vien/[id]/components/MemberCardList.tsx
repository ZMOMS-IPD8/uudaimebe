import Image from "next/image";

type Member = NonNullable<
  Awaited<ReturnType<typeof import("@/server/nhan-vien").getMemberDetail>>
>;

type Card = Member["the_thanh_vien"][number];

type Props = {
  cards: Card[];
};

function formatDateTime(value: string | Date | null | undefined) {
  if (!value) return "Chưa cập nhật";

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return "Chưa cập nhật";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getCardStatus(value: string) {
  switch (value) {
    case "da_kich_hoat":
      return {
        label: "Đã kích hoạt",
        className: "bg-success-light text-success",
      };
    case "chua_kich_hoat":
      return {
        label: "Chưa kích hoạt",
        className: "bg-warning-light text-warning",
      };
    case "da_huy":
      return {
        label: "Đã hủy",
        className: "bg-danger-light text-danger",
      };
    default:
      return {
        label: value || "Không xác định",
        className: "bg-background-tertiary text-text-secondary",
      };
  }
}

function CardBenefitList({ card }: { card: Card }) {
  const activeBenefits = card.quyen_loi.filter((benefit) => benefit.trang_thai);

  return (
    <div className="border-t border-border bg-card px-4 py-4 sm:px-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h4 className="text-sm font-bold text-text-primary">
            Quyền lợi của thẻ
          </h4>
          <p className="mt-1 text-xs text-text-muted">
            Danh sách sản phẩm và số lượng được hưởng.
          </p>
        </div>

        <span className="rounded-full bg-success-light px-2.5 py-1 text-xs font-semibold text-success">
          {activeBenefits.length}/{card.quyen_loi.length} quyền lợi đang áp dụng
        </span>
      </div>

      {card.quyen_loi.length === 0 ? (
        <div className="rounded-xl bg-background-secondary px-4 py-6 text-center">
          <p className="text-sm font-medium text-text-secondary">
            Chưa có quyền lợi được ghi nhận
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="bg-background-secondary text-xs text-text-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Sản phẩm</th>
                <th className="px-3 py-3 text-center font-semibold">Tổng số</th>
                <th className="px-3 py-3 text-center font-semibold">Đã đặt</th>
                <th className="px-3 py-3 text-center font-semibold">Đã giao</th>
                <th className="px-3 py-3 text-center font-semibold">Còn lại</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {card.quyen_loi.map((benefit) => {
                const remaining =
                  benefit.so_luong -
                  benefit.so_luong_da_dat -
                  benefit.so_luong_da_giao;

                return (
                  <tr
                    key={benefit.id}
                    className={
                      benefit.trang_thai
                        ? "bg-card"
                        : "bg-background-secondary/60"
                    }
                  >
                    <td className="px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {benefit.anh_san_pham_luu ? (
                          <Image
                            src={benefit.anh_san_pham_luu}
                            alt={benefit.ten_san_pham_luu}
                            width={44}
                            height={44}
                            unoptimized
                            className="h-11 w-11 shrink-0 rounded-lg border border-border object-cover"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-background-secondary text-lg text-text-muted">
                            ▧
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="font-semibold text-text-primary">
                            {benefit.ten_san_pham_luu}
                          </p>
                          <p className="mt-1 text-xs text-text-muted">
                            {benefit.ma_san_pham_luu || "Không có mã"}
                          </p>
                          {!benefit.trang_thai && (
                            <p className="mt-1 text-xs font-medium text-danger">
                              Ngừng áp dụng
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-3 py-3 text-center font-medium text-text-primary">
                      {benefit.so_luong}
                    </td>

                    <td className="px-3 py-3 text-center text-text-secondary">
                      {benefit.so_luong_da_dat}
                    </td>

                    <td className="px-3 py-3 text-center text-text-secondary">
                      {benefit.so_luong_da_giao}
                    </td>

                    <td className="px-3 py-3 text-center">
                      <span
                        className={`font-semibold ${
                          remaining > 0 && benefit.trang_thai
                            ? "text-success"
                            : "text-text-muted"
                        }`}
                      >
                        {Math.max(remaining, 0)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {card.anh_minh_chung_kich_hoat && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <div>
            <p className="text-xs font-semibold text-text-secondary">
              Ảnh minh chứng kích hoạt
            </p>
            <p className="mt-1 text-xs text-text-muted">
              Hình ảnh được lưu khi nhân viên thực hiện kích hoạt thẻ.
            </p>
          </div>

          <a
            href={card.anh_minh_chung_kich_hoat}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-lg border border-border px-3 py-2 text-xs font-semibold text-primary transition hover:border-primary hover:bg-primary-light"
          >
            Xem ảnh minh chứng
          </a>
        </div>
      )}

      {card.ghi_chu && (
        <div className="mt-4 border-t border-border pt-3">
          <p className="text-xs font-semibold text-text-secondary">Ghi chú</p>
          <p className="mt-1 whitespace-pre-wrap text-sm text-text-secondary">
            {card.ghi_chu}
          </p>
        </div>
      )}

      {card.ly_do_huy && (
        <div className="mt-4 rounded-lg border border-danger/20 bg-danger-light px-4 py-3">
          <p className="text-xs font-semibold text-danger">
            Lý do hủy: {card.ly_do_huy}
          </p>
        </div>
      )}
    </div>
  );
}

export default function MemberCardList({ cards }: Props) {
  const sortedCards = [...cards].sort((a, b) => {
    const dateA = a.ngay_kich_hoat ? new Date(a.ngay_kich_hoat).getTime() : 0;
    const dateB = b.ngay_kich_hoat ? new Date(b.ngay_kich_hoat).getTime() : 0;

    return dateB - dateA;
  });

  const activeCards = cards.filter(
    (card) => card.trang_thai === "da_kich_hoat",
  );

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
        <div>
          <h2 className="font-bold text-text-primary">Thẻ thành viên</h2>
          <p className="mt-1 text-xs text-text-muted">
            Theo dõi các thẻ đã kích hoạt và quyền lợi của từng thẻ.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-background-secondary px-3 py-1.5 text-xs font-semibold text-text-secondary">
            {cards.length} thẻ
          </span>
          <span className="rounded-full bg-success-light px-3 py-1.5 text-xs font-semibold text-success">
            {activeCards.length} đã kích hoạt
          </span>
        </div>
      </div>

      {sortedCards.length === 0 ? (
        <div className="px-5 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-background-secondary text-2xl text-text-muted">
            ♙
          </div>

          <h3 className="mt-4 font-bold text-text-primary">
            Chưa có thẻ thành viên
          </h3>

          <p className="mt-2 text-sm text-text-muted">
            Khách hàng chưa được cấp thẻ thành viên nào.
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border">
          {sortedCards.map((card, index) => {
            const cardStatus = getCardStatus(card.trang_thai);
            const isActivated = card.trang_thai === "da_kich_hoat";

            return (
              <div key={card.id} className="p-4 sm:px-5">
                {isActivated ? (
                  <details className="group overflow-hidden rounded-xl border border-border bg-card">
                    <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 transition hover:bg-background-secondary/70 [&::-webkit-details-marker]:hidden">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-light text-sm font-bold text-primary">
                          {String(index + 1).padStart(2, "0")}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-semibold text-text-primary">
                              {card.ten_mau_the_luu || card.ten_the}
                            </h3>

                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${cardStatus.className}`}
                            >
                              {cardStatus.label}
                            </span>
                          </div>

                          <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted">
                            <span>Mẫu: {card.ma_mau_the}</span>
                            <span>
                              Kích hoạt: {formatDateTime(card.ngay_kich_hoat)}
                            </span>
                            <span>{card.quyen_loi.length} quyền lợi</span>
                          </div>
                        </div>
                      </div>

                      <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-primary">
                        <span className="hidden sm:inline">Xem quyền lợi</span>
                        <span
                          aria-hidden="true"
                          className="text-lg transition-transform group-open:rotate-180"
                        >
                          ⌄
                        </span>
                      </span>
                    </summary>

                    <CardBenefitList card={card} />
                  </details>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background-secondary/50 p-4">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-background-secondary text-sm font-bold text-text-muted">
                        {String(index + 1).padStart(2, "0")}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-semibold text-text-primary">
                            {card.ten_mau_the_luu || card.ten_the}
                          </h3>

                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${cardStatus.className}`}
                          >
                            {cardStatus.label}
                          </span>
                        </div>

                        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-muted">
                          <span>Mẫu: {card.ma_mau_the}</span>
                          <span>
                            Ngày kích hoạt:{" "}
                            {formatDateTime(card.ngay_kich_hoat)}
                          </span>
                        </div>

                        {card.ly_do_huy && (
                          <p className="mt-2 text-xs text-danger">
                            Lý do hủy: {card.ly_do_huy}
                          </p>
                        )}
                      </div>
                    </div>

                    <span className="text-xs text-text-muted">
                      Không có quyền lợi đang sử dụng
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
