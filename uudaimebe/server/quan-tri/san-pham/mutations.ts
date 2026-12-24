import "server-only";

import { ensureAdmin, execute, queryOne } from "../shared";

import type { AdminProductInput } from "./types";

function validateProduct(input: AdminProductInput) {
  if (!input.ten_san_pham.trim()) {
    throw new Error("Tên sản phẩm không được để trống.");
  }

  if (!input.slug.trim()) {
    throw new Error("Slug không được để trống.");
  }

  if ((input.gia_niem_yet ?? 0) < 0) {
    throw new Error("Giá niêm yết không hợp lệ.");
  }
}

export async function createAdminProduct(input: AdminProductInput) {
  await ensureAdmin();
  validateProduct(input);

  return queryOne<{ id: string }>(
    `
      INSERT INTO san_pham (
        ten_san_pham,
        mo_ta,
        anh_san_pham,
        trang_thai,
        slug,
        don_vi_tinh,
        thuong_hieu,
        anh_phu,
        gia_niem_yet
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING id
    `,
    [
      input.ten_san_pham.trim(),
      input.mo_ta ?? null,
      input.anh_san_pham ?? null,
      input.trang_thai ?? true,
      input.slug.trim(),
      input.don_vi_tinh ?? null,
      input.thuong_hieu ?? null,
      input.anh_phu ?? [],
      input.gia_niem_yet ?? 0,
    ],
  );
}

export async function updateAdminProduct(id: string, input: AdminProductInput) {
  await ensureAdmin();
  validateProduct(input);

  const result = await execute(
    `
      UPDATE san_pham
      SET
        ten_san_pham = $1,
        mo_ta = $2,
        anh_san_pham = $3,
        trang_thai = $4,
        slug = $5,
        don_vi_tinh = $6,
        thuong_hieu = $7,
        anh_phu = $8,
        gia_niem_yet = $9,
        ngay_cap_nhat = NOW()
      WHERE id = $10
    `,
    [
      input.ten_san_pham.trim(),
      input.mo_ta ?? null,
      input.anh_san_pham ?? null,
      input.trang_thai ?? true,
      input.slug.trim(),
      input.don_vi_tinh ?? null,
      input.thuong_hieu ?? null,
      input.anh_phu ?? [],
      input.gia_niem_yet ?? 0,
      id,
    ],
  );

  if (!result.rowCount) {
    throw new Error("Không tìm thấy sản phẩm.");
  }

  return { success: true };
}

export async function setAdminProductStatus(id: string, active: boolean) {
  await ensureAdmin();

  const result = await execute(
    `UPDATE san_pham SET trang_thai = $1, ngay_cap_nhat = NOW() WHERE id = $2`,
    [active, id],
  );

  if (!result.rowCount) {
    throw new Error("Không tìm thấy sản phẩm.");
  }

  return { success: true };
}
