import "server-only";
import { db } from "@/lib/db";
import { ensureAdmin, execute, queryOne } from "../shared";

import type {
  AdminCardTemplateInput,
  AdminTemplateProductInput,
} from "./types";

export async function createAdminCardTemplate(input: AdminCardTemplateInput) {
  await ensureAdmin();

  if (!input.ma_the.trim() || !input.ten_the.trim() || !input.slug.trim()) {
    throw new Error("Mã thẻ, tên thẻ và slug là bắt buộc.");
  }

  if (
    (input.gia_niem_yet ?? 0) < 0 ||
    (input.gia_ban ?? 0) < 0 ||
    (input.gia_ban ?? 0) > (input.gia_niem_yet ?? 0)
  ) {
    throw new Error("Giá bán phải từ 0 đến giá niêm yết.");
  }

  const result = await queryOne<{ id: string }>(
    `
      INSERT INTO mau_the_thanh_vien (
        ma_the,
        ten_the,
        slug,
        mo_ta,
        noi_dung_chi_tiet,
        anh_the,
        anh_bia,
        gia_niem_yet,
        gia_ban,
        trang_thai,
        thu_tu_hien_thi
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
      RETURNING id
    `,
    [
      input.ma_the.trim(),
      input.ten_the.trim(),
      input.slug.trim(),
      input.mo_ta ?? null,
      input.noi_dung_chi_tiet ?? null,
      input.anh_the ?? null,
      input.anh_bia ?? null,
      input.gia_niem_yet ?? 0,
      input.gia_ban ?? 0,
      input.trang_thai ?? true,
      input.thu_tu_hien_thi ?? 0,
    ],
  );

  return result;
}

export async function updateAdminCardTemplate(
  id: string,
  input: AdminCardTemplateInput,
) {
  await ensureAdmin();

  if (
    (input.gia_niem_yet ?? 0) < 0 ||
    (input.gia_ban ?? 0) < 0 ||
    (input.gia_ban ?? 0) > (input.gia_niem_yet ?? 0)
  ) {
    throw new Error("Giá bán phải từ 0 đến giá niêm yết.");
  }

  const result = await execute(
    `
      UPDATE mau_the_thanh_vien
      SET
        ma_the = $1,
        ten_the = $2,
        slug = $3,
        mo_ta = $4,
        noi_dung_chi_tiet = $5,
        anh_the = $6,
        anh_bia = $7,
        gia_niem_yet = $8,
        gia_ban = $9,
        trang_thai = $10,
        thu_tu_hien_thi = $11,
        ngay_cap_nhat = NOW()
      WHERE id = $12
    `,
    [
      input.ma_the.trim(),
      input.ten_the.trim(),
      input.slug.trim(),
      input.mo_ta ?? null,
      input.noi_dung_chi_tiet ?? null,
      input.anh_the ?? null,
      input.anh_bia ?? null,
      input.gia_niem_yet ?? 0,
      input.gia_ban ?? 0,
      input.trang_thai ?? true,
      input.thu_tu_hien_thi ?? 0,
      id,
    ],
  );

  if (!result.rowCount) {
    throw new Error("Không tìm thấy mẫu thẻ.");
  }

  return { success: true };
}

export async function setAdminTemplateProducts(
  templateId: string,
  products: AdminTemplateProductInput[],
) {
  await ensureAdmin();

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    await client.query(
      `DELETE FROM san_pham_trong_mau_the WHERE mau_the_id = $1`,
      [templateId],
    );

    for (const [index, product] of products.entries()) {
      if (product.so_luong < 1) {
        throw new Error("Số lượng sản phẩm phải lớn hơn 0.");
      }

      await client.query(
        `
          INSERT INTO san_pham_trong_mau_the (
            mau_the_id,
            san_pham_id,
            so_luong,
            thu_tu_hien_thi,
            trang_thai
          )
          VALUES ($1,$2,$3,$4,$5)
        `,
        [
          templateId,
          product.san_pham_id,
          product.so_luong,
          product.thu_tu_hien_thi ?? index,
          product.trang_thai ?? true,
        ],
      );
    }

    await client.query("COMMIT");
    return { success: true };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
