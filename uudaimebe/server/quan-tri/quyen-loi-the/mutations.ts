import "server-only";

import { ensureAdmin, execute, queryOne } from "../shared";

import type { UpdateAdminCardBenefitInput } from "./types";

export async function updateAdminCardBenefit(
  id: string,
  input: UpdateAdminCardBenefitInput,
) {
  await ensureAdmin();

  if (!input.ten_san_pham_luu.trim()) {
    throw new Error("Tên sản phẩm không được để trống.");
  }

  if (!Number.isInteger(input.so_luong) || input.so_luong < 1) {
    throw new Error("Số lượng phải là số nguyên lớn hơn 0.");
  }

  const current = await queryOne<{
    so_luong_da_dat: number;
    so_luong_da_giao: number;
  }>(
    `
      SELECT so_luong_da_dat, so_luong_da_giao
      FROM quyen_loi_the_thanh_vien
      WHERE id = $1
      LIMIT 1
    `,
    [id],
  );

  if (!current) {
    throw new Error("Không tìm thấy quyền lợi thẻ.");
  }

  if (input.so_luong < current.so_luong_da_dat + current.so_luong_da_giao) {
    throw new Error(
      "Số lượng mới không được nhỏ hơn số lượng đã đặt và đã giao.",
    );
  }

  await execute(
    `
      UPDATE quyen_loi_the_thanh_vien
      SET
        ten_san_pham_luu = $1,
        ma_san_pham_luu = $2,
        anh_san_pham_luu = $3,
        so_luong = $4,
        trang_thai = $5
      WHERE id = $6
    `,
    [
      input.ten_san_pham_luu.trim(),
      input.ma_san_pham_luu ?? null,
      input.anh_san_pham_luu ?? null,
      input.so_luong,
      input.trang_thai,
      id,
    ],
  );

  return { success: true };
}

export async function setAdminCardBenefitStatus(id: string, active: boolean) {
  await ensureAdmin();

  const result = await execute(
    `UPDATE quyen_loi_the_thanh_vien SET trang_thai = $1 WHERE id = $2`,
    [active, id],
  );

  if (!result.rowCount) {
    throw new Error("Không tìm thấy quyền lợi thẻ.");
  }

  return { success: true };
}
