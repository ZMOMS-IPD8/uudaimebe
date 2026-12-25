"use client";

import { useState } from "react";

type Props = {
  open: boolean;
  loading: boolean;
  cardName: string;
  onClose: () => void;
  onConfirm: (reason: string) => void;
};

export default function CancelMemberCardDialog({
  open,
  loading,
  cardName,
  onClose,
  onConfirm,
}: Props) {
  const [reason, setReason] = useState("");

  if (!open) return null;

  function handleClose() {
    if (loading) return;

    setReason("");
    onClose();
  }

  function handleConfirm() {
    const value = reason.trim();

    if (!value || value.length > 1000 || loading) return;

    onConfirm(value);
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-[2px]">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-6 w-6"
          >
            <path d="M12 9v4m0 4h.01M10.3 3.9 2.8 17a2 2 0 0 0 1.7 3h15a2 2 0 0 0 1.7-3l-7.5-13.1a2 2 0 0 0-3.4 0Z" />
          </svg>
        </div>

        <h2 className="mt-4 text-lg font-bold text-[#172B4D]">
          Xác nhận hủy thẻ
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-slate-500">
          Chị đang thực hiện hủy thẻ{" "}
          <span className="font-semibold text-slate-700">{cardName}</span>. Thẻ
          sẽ được chuyển sang trạng thái Đã hủy.
        </p>

        <div className="mt-5">
          <label
            htmlFor="cancel-card-reason"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Lý do hủy thẻ <span className="text-rose-500">*</span>
          </label>

          <textarea
            id="cancel-card-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={1000}
            rows={4}
            placeholder="Nhập lý do hủy thẻ..."
            disabled={loading}
            className="w-full resize-y rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100 disabled:bg-slate-50"
          />

          <div className="mt-1 flex justify-between gap-3">
            <p className="text-xs text-slate-400">Bắt buộc nhập lý do.</p>
            <p className="text-xs text-slate-400">{reason.length}/1000</p>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={handleClose}
            disabled={loading}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Đóng
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={loading || !reason.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            Xác nhận hủy
          </button>
        </div>
      </div>
    </div>
  );
}
