"use client";

import { useEffect, useState } from "react";
import OrderManagerUpdateDialog from "./OrderManagerUpdateDialog";

type Action =
  | "reject"
  | "ship"
  | "edit_shipping"
  | "deliver"
  | "delivery_failed";

type ActivatedCard = {
  id: string;
  ten_mau_the_luu: string | null;
  ten_the: string;
  ma_the: string | null;
  anh_the: string | null;
  trang_thai: string;
  ngay_kich_hoat: string | null;
  anh_minh_chung_kich_hoat: string | null;
};

type OrderDetail = {
  id: string;
  ma_don_giao: string;
  ten_nguoi_nhan: string;
  so_dien_thoai_nhan: string;
  tinh_thanh: string | null;
  phuong_xa: string | null;
  dia_chi_cu_the: string;
  chi_tiet_dia_chi: string | null;
  trang_thai: string;
  don_vi_van_chuyen: string | null;
  ma_van_don: string | null;
  ghi_chu_giao_hang: string | null;
  ghi_chu_noi_bo: string | null;
  ngay_tao: string;
  ngay_xac_nhan: string | null;
  ngay_gui_hang: string | null;
  ngay_giao_thanh_cong: string | null;
  ngay_huy: string | null;
  ngay_tu_choi: string | null;
  ly_do_huy: string | null;
  ly_do_tu_choi: string | null;
  activated_card: ActivatedCard | null;
  items: {
    id: string;
    ten_san_pham_luu: string;
    anh_san_pham_luu: string | null;
    so_luong: number;
  }[];
};

type Props = {
  orderId: string;
  onClose: () => void;
  onUpdated: () => void;
};

const statusLabels: Record<string, string> = {
  cho_xu_ly: "Chờ xử lý",
  da_xac_nhan: "Đã xác nhận",
  dang_giao: "Đang giao",
  giao_thanh_cong: "Giao thành công",
  da_huy: "Đã hủy",
  tu_choi: "Đã từ chối",
};

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function isValidImageUrl(value: string | null | undefined) {
  if (!value) return false;

  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

export default function OrderManagerDetail({
  orderId,
  onClose,
  onUpdated,
}: Props) {
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [action, setAction] = useState<Action | null>(null);
  const [approving, setApproving] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchDetail() {
      setLoading(true);
      setError("");
      setOrder(null);

      try {
        const response = await fetch(
          `/api/quan-ly-don-hang/don-giao-hang/${encodeURIComponent(orderId)}`,
          {
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result = await response.json().catch(() => null);

        if (!response.ok || !result?.success || !result.data) {
          throw new Error(
            result?.message ?? "Không thể tải chi tiết đơn hàng.",
          );
        }

        if (!controller.signal.aborted) {
          setOrder(result.data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err instanceof Error ? err.message : "Đã xảy ra lỗi.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void fetchDetail();

    return () => {
      controller.abort();
    };
  }, [orderId]);

  async function approveOrder() {
    if (!order || approving) return;

    if (!isValidImageUrl(order.activated_card?.anh_minh_chung_kich_hoat)) {
      setError("Không thể duyệt đơn vì chưa có ảnh minh chứng kích hoạt thẻ.");
      return;
    }

    const confirmed = window.confirm(
      `Bạn đã kiểm tra ảnh minh chứng kích hoạt thẻ của đơn ${order.ma_don_giao} và xác nhận duyệt đơn này?`,
    );

    if (!confirmed) return;

    setApproving(true);
    setError("");

    try {
      const response = await fetch(
        `/api/quan-ly-don-hang/don-giao-hang/${encodeURIComponent(orderId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ action: "approve" }),
        },
      );

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(result?.message ?? "Không thể duyệt đơn.");
      }

      onUpdated();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi duyệt đơn.",
      );
    } finally {
      setApproving(false);
    }
  }

  if (loading) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/40 p-4">
        <div className="rounded-2xl bg-white px-8 py-6 text-sm text-slate-500">
          Đang tải chi tiết đơn hàng...
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/40 p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-6">
          <p className="text-sm text-red-600">
            {error || "Không tìm thấy đơn hàng."}
          </p>

          <button
            type="button"
            onClick={onClose}
            className="mt-5 rounded-xl border border-slate-200 px-4 py-2 text-sm"
          >
            Đóng
          </button>
        </div>
      </div>
    );
  }

  const proofImage = order.activated_card?.anh_minh_chung_kich_hoat;
  const hasProof = isValidImageUrl(proofImage);
  const activatedCard = order.activated_card;

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/40 p-3 sm:p-5">
        <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
            <div>
              <p className="text-xs text-slate-400">Chi tiết đơn hàng</p>

              <h2 className="mt-1 text-lg font-bold text-slate-900">
                {order.ma_don_giao}
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="text-2xl text-slate-400 hover:text-slate-700"
            >
              ×
            </button>
          </div>

          <div className="flex-1 space-y-6 overflow-y-auto p-5 sm:p-6">
            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 p-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            <section>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-slate-900">
                  Trạng thái đơn hàng
                </h3>

                <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                  {statusLabels[order.trang_thai] ?? order.trang_thai}
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <Info label="Ngày tạo" value={formatDate(order.ngay_tao)} />

                <Info
                  label="Ngày xác nhận"
                  value={formatDate(order.ngay_xac_nhan)}
                />

                <Info
                  label="Ngày gửi hàng"
                  value={formatDate(order.ngay_gui_hang)}
                />

                <Info
                  label="Ngày giao thành công"
                  value={formatDate(order.ngay_giao_thanh_cong)}
                />

                <Info label="Ngày hủy" value={formatDate(order.ngay_huy)} />

                <Info
                  label="Ngày từ chối"
                  value={formatDate(order.ngay_tu_choi)}
                />
              </div>
            </section>

            <section className="border-t border-slate-100 pt-5">
              <h3 className="font-semibold text-slate-900">
                Thông tin người nhận
              </h3>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Info label="Người nhận" value={order.ten_nguoi_nhan} />

                <Info label="Số điện thoại" value={order.so_dien_thoai_nhan} />

                <Info
                  label="Địa chỉ"
                  value={[
                    order.chi_tiet_dia_chi,
                    order.dia_chi_cu_the,
                    order.phuong_xa,
                    order.tinh_thanh,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                  wide
                />
              </div>
            </section>

            <section className="border-t border-slate-100 pt-5">
              <h3 className="font-semibold text-slate-900">
                Minh chứng kích hoạt thẻ thành viên
              </h3>

              {!activatedCard ? (
                <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm font-semibold text-amber-800">
                    Chưa tìm thấy thông tin thẻ thành viên.
                  </p>

                  <p className="mt-1 text-sm leading-6 text-amber-700">
                    Vui lòng kiểm tra lại thông tin kích hoạt trước khi xử lý
                    đơn hàng.
                  </p>
                </div>
              ) : (
                <>
                  <div className="mt-3 grid gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:grid-cols-2">
                    <Info
                      label="Tên thẻ"
                      value={
                        activatedCard.ten_the ||
                        activatedCard.ten_mau_the_luu ||
                        "—"
                      }
                    />

                    <Info label="Mã thẻ" value={activatedCard.ma_the ?? "—"} />

                    <Info
                      label="Trạng thái kích hoạt"
                      value={activatedCard.trang_thai || "—"}
                    />

                    <Info
                      label="Ngày kích hoạt"
                      value={formatDate(activatedCard.ngay_kich_hoat)}
                    />
                  </div>

                  <div className="mt-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-slate-800">
                        Ảnh minh chứng kích hoạt
                      </p>

                      {hasProof ? (
                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                          Đã có minh chứng
                        </span>
                      ) : (
                        <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
                          Chưa có minh chứng
                        </span>
                      )}
                    </div>

                    {hasProof ? (
                      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                        <a
                          href={proofImage!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block"
                          aria-label="Mở ảnh minh chứng kích hoạt trong tab mới"
                        >
                          <img
                            src={proofImage!}
                            alt="Ảnh minh chứng kích hoạt thẻ thành viên"
                            className="max-h-[480px] w-full object-contain"
                          />
                        </a>

                        <div className="border-t border-slate-200 px-4 py-3">
                          <a
                            href={proofImage!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm font-semibold text-[#d7407a] hover:text-[#c33169]"
                          >
                            Mở ảnh kích thước đầy đủ
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                        <p className="text-sm font-semibold text-red-700">
                          Không có ảnh minh chứng kích hoạt.
                        </p>

                        <p className="mt-1 text-sm leading-6 text-red-600">
                          Đơn hàng chưa đủ điều kiện để duyệt. Vui lòng kiểm tra
                          và bổ sung minh chứng trước khi tiếp tục.
                        </p>
                      </div>
                    )}
                  </div>
                </>
              )}
            </section>

            <section className="border-t border-slate-100 pt-5">
              <h3 className="font-semibold text-slate-900">
                Sản phẩm trong đơn
              </h3>

              <div className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-100">
                {order.items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 p-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      {item.anh_san_pham_luu &&
                        isValidImageUrl(item.anh_san_pham_luu) && (
                          <img
                            src={item.anh_san_pham_luu}
                            alt={item.ten_san_pham_luu}
                            className="h-12 w-12 shrink-0 rounded-lg border border-slate-100 object-cover"
                          />
                        )}

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800">
                          {item.ten_san_pham_luu}
                        </p>
                      </div>
                    </div>

                    <p className="shrink-0 text-sm font-semibold text-slate-700">
                      x{item.so_luong}
                    </p>
                  </div>
                ))}

                {order.items.length === 0 && (
                  <p className="p-4 text-sm text-slate-400">
                    Đơn hàng chưa có sản phẩm.
                  </p>
                )}
              </div>
            </section>

            <section className="border-t border-slate-100 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold text-slate-900">
                  Thông tin vận chuyển
                </h3>

                {order.trang_thai === "dang_giao" && (
                  <button
                    type="button"
                    onClick={() => setAction("edit_shipping")}
                    className="rounded-lg border border-[#d7407a] px-3 py-1.5 text-xs font-semibold text-[#d7407a] hover:bg-pink-50"
                  >
                    Chỉnh sửa
                  </button>
                )}
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Info
                  label="Hãng vận chuyển"
                  value={order.don_vi_van_chuyen ?? "Chưa cập nhật"}
                />

                <Info
                  label="Mã vận đơn"
                  value={order.ma_van_don ?? "Chưa cập nhật"}
                />
              </div>

              {order.trang_thai === "dang_giao" && (
                <p className="mt-3 text-xs text-slate-400">
                  Bạn có thể chỉnh sửa hãng vận chuyển hoặc mã vận đơn nếu thông
                  tin đã nhập chưa chính xác.
                </p>
              )}
            </section>

            {(order.ly_do_huy || order.ly_do_tu_choi) && (
              <section className="rounded-xl bg-red-50 p-4">
                <p className="text-sm font-semibold text-red-700">
                  {order.ly_do_tu_choi ? "Lý do từ chối" : "Lý do hủy đơn"}
                </p>

                <p className="mt-2 text-sm text-red-600">
                  {order.ly_do_tu_choi ?? order.ly_do_huy}
                </p>
              </section>
            )}

            {order.ghi_chu_giao_hang && (
              <section>
                <p className="text-sm font-semibold text-slate-800">
                  Ghi chú giao hàng
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  {order.ghi_chu_giao_hang}
                </p>
              </section>
            )}

            {order.ghi_chu_noi_bo && (
              <section>
                <p className="text-sm font-semibold text-slate-800">
                  Ghi chú nội bộ
                </p>

                <p className="mt-2 text-sm text-slate-600">
                  {order.ghi_chu_noi_bo}
                </p>
              </section>
            )}
          </div>

          <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 p-4 sm:px-6">
            {order.trang_thai === "cho_xu_ly" && (
              <>
                <button
                  type="button"
                  onClick={() => setAction("reject")}
                  className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  Từ chối
                </button>

                <button
                  type="button"
                  onClick={approveOrder}
                  disabled={approving || !hasProof}
                  title={
                    !hasProof
                      ? "Cần có ảnh minh chứng kích hoạt trước khi duyệt"
                      : "Duyệt đơn hàng"
                  }
                  className="rounded-xl bg-[#d7407a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c33169] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {approving ? "Đang duyệt..." : "Duyệt đơn"}
                </button>
              </>
            )}

            {order.trang_thai === "da_xac_nhan" && (
              <button
                type="button"
                onClick={() => setAction("ship")}
                className="rounded-xl bg-[#d7407a] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c33169]"
              >
                Nhập thông tin gửi hàng
              </button>
            )}

            {order.trang_thai === "dang_giao" && (
              <>
                <button
                  type="button"
                  onClick={() => setAction("delivery_failed")}
                  className="rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 hover:bg-red-50"
                >
                  Giao không thành công
                </button>

                <button
                  type="button"
                  onClick={() => setAction("deliver")}
                  className="rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                  Giao thành công
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>

      {action && (
        <OrderManagerUpdateDialog
          orderId={orderId}
          action={action}
          initialCarrier={order.don_vi_van_chuyen}
          initialTrackingCode={order.ma_van_don}
          onClose={() => setAction(null)}
          onSuccess={() => {
            setAction(null);
            onUpdated();
          }}
        />
      )}
    </>
  );
}

function Info({
  label,
  value,
  wide = false,
}: {
  label: string;
  value: string;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <p className="text-xs text-slate-400">{label}</p>

      <p className="mt-1 break-words text-sm font-medium text-slate-700">
        {value || "—"}
      </p>
    </div>
  );
}
