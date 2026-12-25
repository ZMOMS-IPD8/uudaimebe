"use client";

import { useState } from "react";

import type {
  AdminDeliveryOrder,
  AdminShippingInput,
} from "../../components/delivery-order-types";

type Props = {
  order: AdminDeliveryOrder;
  saving: boolean;
  error: string;
  onCancel: () => void;
  onSubmit: (input: AdminShippingInput) => Promise<void>;
};

function ShippingUpdateFormFields({
  order,
  saving,
  error,
  onCancel,
  onSubmit,
}: Props) {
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
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        await onSubmit(form);
      }}
      className="rounded-2xl border border-pink-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-5">
        <h2 className="text-base font-bold text-[#172B4D]">
          Cập nhật thông tin vận chuyển
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Đơn hàng {order.ma_don_giao}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-600">
            Đơn vị vận chuyển *
          </label>
          <input
            required
            value={form.don_vi_van_chuyen}
            onChange={(event) =>
              updateField("don_vi_van_chuyen", event.target.value)
            }
            className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          />
        </div>

        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-600">
            Mã vận đơn *
          </label>
          <input
            required
            value={form.ma_van_don}
            onChange={(event) => updateField("ma_van_don", event.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-2 block text-xs font-semibold text-slate-600">
            Ghi chú giao hàng
          </label>
          <textarea
            rows={3}
            value={form.ghi_chu_giao_hang}
            onChange={(event) =>
              updateField("ghi_chu_giao_hang", event.target.value)
            }
            className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-2 block text-xs font-semibold text-slate-600">
            Ghi chú nội bộ
          </label>
          <textarea
            rows={3}
            value={form.ghi_chu_noi_bo}
            onChange={(event) =>
              updateField("ghi_chu_noi_bo", event.target.value)
            }
            className="w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100"
          />
        </div>
      </div>

      {error && (
        <div className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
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

      <p className="mt-3 text-xs text-slate-400">
        Thao tác này không thay đổi trạng thái đơn hàng hoặc số lượng quyền lợi.
      </p>
    </form>
  );
}

export default function ShippingUpdateForm(props: Props) {
  if (props.order.trang_thai !== "dang_giao") {
    return null;
  }

  return <ShippingUpdateFormFields key={props.order.id} {...props} />;
}
