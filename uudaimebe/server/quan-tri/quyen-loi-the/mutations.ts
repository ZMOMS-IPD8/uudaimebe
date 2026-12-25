import { db } from "@/lib/db";

import type { UpdateAdminCardBenefitInput } from "./types";

export async function updateAdminCardBenefit(
  id: string,
  input: UpdateAdminCardBenefitInput,
): Promise<void> {
  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const currentResult = await client.query<{
      id: string;
      so_luong: number | string;
      so_luong_da_dat: number | string;
      so_luong_da_giao: number | string;
    }>(
      `
        SELECT
          id,
          so_luong,
          so_luong_da_dat,
          so_luong_da_giao
        FROM public.quyen_loi_the_thanh_vien
        WHERE id = $1
        FOR UPDATE
      `,
      [id],
    );

    const current = currentResult.rows[0];

    if (!current) {
      throw new Error("Không tìm thấy quyền lợi thẻ.");
    }

    const soLuongDaDat = Number(current.so_luong_da_dat ?? 0);
    const soLuongDaGiao = Number(current.so_luong_da_giao ?? 0);

    if (input.so_luong < soLuongDaDat || input.so_luong < soLuongDaGiao) {
      throw new Error(
        "Số lượng mới không được nhỏ hơn số lượng đã đặt và đã giao.",
      );
    }

    await client.query(
      `
        UPDATE public.quyen_loi_the_thanh_vien
        SET
          ten_san_pham_luu = $2,
          ma_san_pham_luu = $3,
          anh_san_pham_luu = $4,
          so_luong = $5,
          trang_thai = $6
        WHERE id = $1
      `,
      [
        id,
        input.ten_san_pham_luu.trim(),
        input.ma_san_pham_luu?.trim() || null,
        input.anh_san_pham_luu?.trim() || null,
        input.so_luong,
        input.trang_thai,
      ],
    );

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export async function setAdminCardBenefitStatus(
  id: string,
  trangThai: boolean,
): Promise<void> {
  const result = await db.query(
    `
      UPDATE public.quyen_loi_the_thanh_vien
      SET trang_thai = $2
      WHERE id = $1
      RETURNING id
    `,
    [id, trangThai],
  );

  if (result.rowCount === 0) {
    throw new Error("Không tìm thấy quyền lợi thẻ.");
  }
}
