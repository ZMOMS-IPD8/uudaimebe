import "server-only";

import { ensureAdmin, execute, queryOne } from "../shared";

import type { AdminShippingInput } from "./types";

export async function updateAdminOrderShipping(
  orderId: string,
  input: AdminShippingInput,
) {
  await ensureAdmin();

  if (!input.don_vi_van_chuyen.trim()) {
    throw new Error("Vui lòng nhập đơn vị vận chuyển.");
  }

  if (!input.ma_van_don.trim()) {
    throw new Error("Vui lòng nhập mã vận đơn.");
  }

  const order = await queryOne<{ trang_thai: string }>(
    `SELECT trang_thai FROM don_giao_hang WHERE id = $1 LIMIT 1`,
    [orderId],
  );

  if (!order) {
    throw new Error("Không tìm thấy đơn giao hàng.");
  }

  if (!["da_xac_nhan", "dang_giao"].includes(order.trang_thai)) {
    throw new Error("Đơn hàng chưa ở trạng thái được cập nhật vận chuyển.");
  }

  await execute(
    `
      UPDATE don_giao_hang
      SET
        don_vi_van_chuyen = $1,
        ma_van_don = $2,
        ghi_chu_giao_hang = $3,
        ghi_chu_noi_bo = $4,
        ngay_cap_nhat = NOW()
      WHERE id = $5
    `,
    [
      input.don_vi_van_chuyen.trim(),
      input.ma_van_don.trim(),
      input.ghi_chu_giao_hang ?? null,
      input.ghi_chu_noi_bo ?? null,
      orderId,
    ],
  );

  return { success: true };
}
