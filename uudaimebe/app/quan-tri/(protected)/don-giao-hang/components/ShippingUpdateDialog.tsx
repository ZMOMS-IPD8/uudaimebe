"use client";

import { useState } from "react";

import type {
  AdminDeliveryOrder,
  AdminShippingInput,
} from "./delivery-order-types";

type Props = {
  order: AdminDeliveryOrder | null;
  saving: boolean;
  error: string;
  onClose: () => void;
  onSubmit: (input: AdminShippingInput) => Promise<void>;
};

function ShippingUpdateDialogFields({
  order,
  saving,
  error,
  onClose,
  onSubmit,
}: Props & { order: AdminDeliveryOrder }) {
  const [form, setForm] = useState<AdminShippingInput>(() => ({
    don_vi_van_chuyen: order.don_vi_van_chuyen || "Viettel Post",
    ma_van_don: order.ma_van_don || "",
    ghi_chu_giao_hang: order.ghi_chu_giao_hang || "",
    ghi_chu_noi_bo: order.ghi_chu_noi_bo || "",
  }));

  function updateField<K extends keyof AdminShippingInput>(
    key: K,
    value: AdminShippingInput[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4">
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          await onSubmit(form);
        }}
        className="w-full max-w-xl rounded-2xl bg-white shadow-2xl"
      >
        <div className="border-b border-slate-100 p-5">
          <p className="text-xs text-slate-400">Cập nhật vận chuyển</p>
          <h2 className="mt-1 text-lg font-bold text-[#172B4D]">
            {order.ma_don_giao}
          </h2>
        </div>

        <div className="space-y-4 p-5">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Đơn vị vận chuyển <span className="text-rose-500">*</span>
            </label>
            <input
              required
              value={form.don_vi_van_chuyen}
              onChange={(event) =>
                updateField("don_vi_van_chuyen", event.target.value)
              }
              placeholder="Ví dụ: Viettel Post"
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Mã vận đơn <span className="text-rose-500">*</span>
            </label>
            <input
              required
              value={form.ma_van_don}
              onChange={(event) =>
                updateField("ma_van_don", event.target.value)
              }
              placeholder="Nhập mã vận đơn"
              className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Ghi chú giao hàng
            </label>
            <textarea
              rows={3}
              value={form.ghi_chu_giao_hang}
              onChange={(event) =>
                updateField("ghi_chu_giao_hang", event.target.value)
              }
              placeholder="Thông tin dành cho người nhận..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-600">
              Ghi chú nội bộ
            </label>
            <textarea
              rows={3}
              value={form.ghi_chu_noi_bo}
              onChange={(event) =>
                updateField("ghi_chu_noi_bo", event.target.value)
              }
              placeholder="Ghi chú nội bộ dành cho quản trị..."
              className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
            />
          </div>

          {error && (
            <div className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <p className="text-xs leading-relaxed text-slate-400">
            Chỉ cập nhật thông tin vận chuyển. Trạng thái đơn và số lượng quyền
            lợi không thay đổi.
          </p>
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 p-5">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="h-10 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            Hủy
          </button>

          <button
            type="submit"
            disabled={saving}
            className="h-10 rounded-xl bg-[#D7407A] px-4 text-sm font-semibold text-white hover:bg-[#BD3268] disabled:opacity-50"
          >
            {saving ? "Đang lưu..." : "Lưu thông tin"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ShippingUpdateDialog(props: Props) {
  if (!props.order) {
    return null;
  }

  return (
    <ShippingUpdateDialogFields
      key={props.order.id}
      {...props}
      order={props.order}
    />
  );
}
