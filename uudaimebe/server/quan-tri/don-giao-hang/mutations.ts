import "server-only";

import { ensureAdmin, queryOne } from "../shared";

import type { AdminShippingInput } from "./types";

export async function updateAdminOrderShipping(
  orderId: string,
  input: AdminShippingInput,
) {
  await ensureAdmin();

  const donViVanChuyen = input.don_vi_van_chuyen?.trim();
  const maVanDon = input.ma_van_don?.trim();

  if (!donViVanChuyen) {
    throw new Error("Vui lòng nhập đơn vị vận chuyển.");
  }

  if (!maVanDon) {
    throw new Error("Vui lòng nhập mã vận đơn.");
  }

  const order = await queryOne<{ id: string; trang_thai: string }>(
    `
      SELECT id, trang_thai
      FROM don_giao_hang
      WHERE id = $1
      LIMIT 1
    `,
    [orderId],
  );

  if (!order) {
    throw new Error("Không tìm thấy đơn giao hàng.");
  }

  if (order.trang_thai !== "dang_giao") {
    throw new Error(
      "Chỉ được cập nhật thông tin vận chuyển khi đơn hàng đang giao.",
    );
  }

  const updatedOrder = await queryOne<{ id: string }>(
    `
      UPDATE don_giao_hang
      SET
        don_vi_van_chuyen = $1,
        ma_van_don = $2,
        ghi_chu_giao_hang = $3,
        ghi_chu_noi_bo = $4,
        ngay_cap_nhat = NOW()
      WHERE id = $5
        AND trang_thai = 'dang_giao'
      RETURNING id
    `,
    [
      donViVanChuyen,
      maVanDon,
      input.ghi_chu_giao_hang?.trim() || null,
      input.ghi_chu_noi_bo?.trim() || null,
      orderId,
    ],
  );

  if (!updatedOrder) {
    throw new Error(
      "Trạng thái đơn hàng đã thay đổi. Vui lòng tải lại dữ liệu.",
    );
  }

  return {
    success: true,
  };
}
