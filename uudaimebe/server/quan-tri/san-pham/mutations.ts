import "server-only";

import { ensureAdmin, execute, queryOne } from "../shared";

import type { AdminProductImageInput, AdminProductInput } from "./types";

function normalizeImages(images?: string[]) {
  if (!Array.isArray(images)) {
    return [];
  }

  return images
    .filter((image): image is string => typeof image === "string")
    .map((image) => image.trim())
    .filter(Boolean);
}

function validateProduct(input: AdminProductInput) {
  if (!input.ten_san_pham?.trim()) {
    throw new Error("Tên sản phẩm không được để trống.");
  }

  if (!input.slug?.trim()) {
    throw new Error("Slug không được để trống.");
  }

  const price = input.gia_niem_yet ?? 0;

  if (!Number.isFinite(price) || price < 0) {
    throw new Error("Giá niêm yết không hợp lệ.");
  }

  if (input.trang_thai !== undefined && typeof input.trang_thai !== "boolean") {
    throw new Error("Trạng thái sản phẩm không hợp lệ.");
  }

  if (input.anh_phu !== undefined && !Array.isArray(input.anh_phu)) {
    throw new Error("Danh sách ảnh bổ sung không hợp lệ.");
  }
}

export async function createAdminProduct(input: AdminProductInput) {
  await ensureAdmin();
  validateProduct(input);

  const anhSanPham = input.anh_san_pham?.trim() || null;
  const anhPhu = normalizeImages(input.anh_phu);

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
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING id
    `,
    [
      input.ten_san_pham.trim(),
      input.mo_ta?.trim() || null,
      anhSanPham,
      input.trang_thai ?? true,
      input.slug.trim(),
      input.don_vi_tinh?.trim() || null,
      input.thuong_hieu?.trim() || null,
      anhPhu,
      input.gia_niem_yet ?? 0,
    ],
  );
}

export async function updateAdminProduct(id: string, input: AdminProductInput) {
  await ensureAdmin();
  validateProduct(input);

  const anhSanPham = input.anh_san_pham?.trim() || null;
  const anhPhu = normalizeImages(input.anh_phu);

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
      input.mo_ta?.trim() || null,
      anhSanPham,
      input.trang_thai ?? true,
      input.slug.trim(),
      input.don_vi_tinh?.trim() || null,
      input.thuong_hieu?.trim() || null,
      anhPhu,
      input.gia_niem_yet ?? 0,
      id,
    ],
  );

  if (!result.rowCount) {
    throw new Error("Không tìm thấy sản phẩm.");
  }

  return { success: true };
}

export async function updateAdminProductImages(
  id: string,
  input: AdminProductImageInput,
) {
  await ensureAdmin();

  if (input.anh_san_pham !== null && typeof input.anh_san_pham !== "string") {
    throw new Error("Ảnh đại diện sản phẩm không hợp lệ.");
  }

  if (!Array.isArray(input.anh_phu)) {
    throw new Error("Danh sách ảnh bổ sung không hợp lệ.");
  }

  const anhSanPham = input.anh_san_pham?.trim() || null;
  const anhPhu = normalizeImages(input.anh_phu);

  const result = await execute(
    `
      UPDATE san_pham
      SET
        anh_san_pham = $1,
        anh_phu = $2,
        ngay_cap_nhat = NOW()
      WHERE id = $3
    `,
    [anhSanPham, anhPhu, id],
  );

  if (!result.rowCount) {
    throw new Error("Không tìm thấy sản phẩm.");
  }

  return { success: true };
}

export async function setAdminProductStatus(id: string, active: boolean) {
  await ensureAdmin();

  const result = await execute(
    `
      UPDATE san_pham
      SET
        trang_thai = $1,
        ngay_cap_nhat = NOW()
      WHERE id = $2
    `,
    [active, id],
  );

  if (!result.rowCount) {
    throw new Error("Không tìm thấy sản phẩm.");
  }

  return { success: true };
}
