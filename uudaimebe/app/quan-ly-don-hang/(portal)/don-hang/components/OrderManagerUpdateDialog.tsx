"use client";

import { useState } from "react";

type Action =
  | "reject"
  | "ship"
  | "edit_shipping"
  | "deliver"
  | "delivery_failed";

type Props = {
  orderId: string;
  action: Action;
  initialCarrier?: string | null;
  initialTrackingCode?: string | null;
  onClose: () => void;
  onSuccess: () => void;
};

const titles: Record<Action, string> = {
  reject: "Từ chối đơn hàng",
  ship: "Xác nhận gửi hàng",
  edit_shipping: "Chỉnh sửa thông tin vận chuyển",
  deliver: "Xác nhận giao thành công",
  delivery_failed: "Xác nhận giao không thành công",
};

const carriers = [
  "Viettel Post",
  "Giao Hàng Nhanh (GHN)",
  "Giao Hàng Tiết Kiệm (GHTK)",
  "J&T Express",
  "VNPost",
  "Shopee Express",
  "Ahamove",
  "Khác",
];

export default function OrderManagerUpdateDialog({
  orderId,
  action,
  initialCarrier,
  initialTrackingCode,
  onClose,
  onSuccess,
}: Props) {
  const [carrier, setCarrier] = useState(initialCarrier || "Viettel Post");
  const [trackingCode, setTrackingCode] = useState(initialTrackingCode || "");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const isShippingAction = action === "ship" || action === "edit_shipping";
  const isReasonAction = action === "reject" || action === "delivery_failed";

  async function handleSubmit() {
    if (loading) return;

    setError("");

    if (isShippingAction && !carrier.trim()) {
      setError("Vui lòng chọn hãng vận chuyển.");
      return;
    }

    if (isShippingAction && !trackingCode.trim()) {
      setError("Vui lòng nhập mã vận đơn.");
      return;
    }

    if (isReasonAction && !reason.trim()) {
      setError("Vui lòng nhập lý do.");
      return;
    }

    const body = isShippingAction
      ? {
          action,
          carrier: carrier.trim(),
          trackingCode: trackingCode.trim(),
        }
      : isReasonAction
        ? {
            action,
            reason: reason.trim(),
          }
        : { action };

    setLoading(true);

    try {
      const response = await fetch(
        `/api/quan-ly-don-hang/don-giao-hang/${encodeURIComponent(orderId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(body),
        },
      );

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(result?.message ?? "Không thể cập nhật đơn hàng.");
      }

      onSuccess();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi cập nhật.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="order-update-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4">
          <h3
            id="order-update-title"
            className="text-lg font-bold text-slate-900"
          >
            {titles[action]}
          </h3>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Đóng"
            className="text-xl leading-none text-slate-400 hover:text-slate-700 disabled:opacity-50"
          >
            ×
          </button>
        </div>

        {isShippingAction && (
          <div className="mt-5 space-y-4">
            {action === "edit_shipping" && (
              <div className="rounded-xl bg-pink-50 p-3 text-sm leading-6 text-pink-700">
                Bạn đang chỉnh sửa thông tin vận chuyển. Trạng thái đơn hàng và
                số lượng quyền lợi không bị thay đổi.
              </div>
            )}

            <div>
              <label
                htmlFor="shipping-carrier"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Hãng vận chuyển
              </label>

              <select
                id="shipping-carrier"
                value={carrier}
                onChange={(event) => setCarrier(event.target.value)}
                disabled={loading}
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none focus:border-[#d7407a] disabled:opacity-50"
              >
                {carriers.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tracking-code"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Mã vận đơn
              </label>

              <input
                id="tracking-code"
                value={trackingCode}
                onChange={(event) => setTrackingCode(event.target.value)}
                disabled={loading}
                placeholder="Nhập mã vận đơn"
                autoComplete="off"
                className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#d7407a] disabled:opacity-50"
              />
            </div>
          </div>
        )}

        {isReasonAction && (
          <div className="mt-5">
            <label
              htmlFor="order-action-reason"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              {action === "reject"
                ? "Lý do từ chối"
                : "Lý do giao hàng không thành công"}
            </label>

            <textarea
              id="order-action-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              disabled={loading}
              rows={4}
              placeholder="Nhập nội dung..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#d7407a] disabled:opacity-50"
            />
          </div>
        )}

        {action === "deliver" && (
          <p className="mt-5 text-sm leading-6 text-slate-600">
            Xác nhận đơn hàng đã được giao thành công? Sau khi xác nhận, số
            lượng sản phẩm sẽ được ghi nhận vào số lượng đã giao của quyền lợi
            thành viên.
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-600"
          >
            {error}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-600 disabled:opacity-50"
          >
            Đóng
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="h-10 rounded-xl bg-[#d7407a] px-5 text-sm font-semibold text-white hover:bg-[#c33169] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Đang cập nhật..."
              : action === "edit_shipping"
                ? "Lưu thay đổi"
                : "Xác nhận"}
          </button>
        </div>
      </div>
    </div>
  );
}
