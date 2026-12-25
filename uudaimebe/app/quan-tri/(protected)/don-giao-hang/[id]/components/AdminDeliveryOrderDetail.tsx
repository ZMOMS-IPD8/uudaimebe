"use client";

import Link from "next/link";
import { useState } from "react";

import type {
  AdminDeliveryOrderApiResponse,
  AdminDeliveryOrderWithDetails,
  AdminShippingInput,
} from "../../components/delivery-order-types";

import DeliveryOrderInformation from "./DeliveryOrderInformation";
import DeliveryOrderItems from "./DeliveryOrderItems";
import DeliveryOrderShipping from "./DeliveryOrderShipping";
import DeliveryOrderTimeline from "./DeliveryOrderTimeline";
import ShippingUpdateForm from "./ShippingUpdateForm";

import DeliveryOrderStatusBadge from "../../components/DeliveryOrderStatusBadge";

type Props = {
  initialOrder: AdminDeliveryOrderWithDetails;
};

export default function AdminDeliveryOrderDetail({ initialOrder }: Props) {
  const [order, setOrder] = useState(initialOrder);
  const [editingShipping, setEditingShipping] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleUpdateShipping(input: AdminShippingInput) {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch(`/api/quan-tri/don-giao-hang/${order.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
      });

      const result =
        (await response.json()) as AdminDeliveryOrderApiResponse<unknown>;

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Không thể cập nhật thông tin vận chuyển.",
        );
      }

      setOrder((current) => ({
        ...current,
        don_vi_van_chuyen: input.don_vi_van_chuyen,
        ma_van_don: input.ma_van_don,
        ghi_chu_giao_hang: input.ghi_chu_giao_hang || null,
        ghi_chu_noi_bo: input.ghi_chu_noi_bo || null,
        ngay_cap_nhat: new Date().toISOString(),
      }));

      setEditingShipping(false);
      setSuccess("Cập nhật thông tin vận chuyển thành công.");
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Không thể cập nhật thông tin vận chuyển.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/quan-tri/don-giao-hang"
            className="text-xs font-medium text-slate-400 hover:text-[#D7407A]"
          >
            ← Quản lý đơn giao hàng
          </Link>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold text-[#172B4D]">
              {order.ma_don_giao}
            </h1>
            <DeliveryOrderStatusBadge status={order.trang_thai} />
          </div>

          <p className="mt-1 text-sm text-slate-500">
            Chi tiết thông tin đơn giao hàng
          </p>
        </div>

        <Link
          href="/quan-tri/don-giao-hang"
          className="inline-flex h-10 items-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          Quay lại danh sách
        </Link>
      </div>

      {success && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {success}
        </div>
      )}

      {error && !editingShipping && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <DeliveryOrderInformation order={order} />

      <DeliveryOrderItems items={order.chi_tiet} />

      <DeliveryOrderShipping
        order={order}
        onEdit={() => {
          setError("");
          setSuccess("");
          setEditingShipping(true);
        }}
      />

      {editingShipping && (
        <ShippingUpdateForm
          order={order}
          saving={saving}
          error={error}
          onCancel={() => {
            if (saving) return;
            setEditingShipping(false);
            setError("");
          }}
          onSubmit={handleUpdateShipping}
        />
      )}

      <DeliveryOrderTimeline order={order} />
    </div>
  );
}
