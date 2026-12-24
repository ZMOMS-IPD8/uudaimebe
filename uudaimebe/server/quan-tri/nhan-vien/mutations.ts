import "server-only";

import { ensureAdmin, execute, queryOne } from "../shared";

import type { UpdateAdminStaffInput } from "./types";

export async function updateAdminStaff(
  staffId: string,
  input: UpdateAdminStaffInput,
) {
  await ensureAdmin();

  const staff = await queryOne<{ id: string }>(
    `
      SELECT id
      FROM tai_khoan
      WHERE id = $1 AND vai_tro = 'nhan_vien'
      LIMIT 1
    `,
    [staffId],
  );

  if (!staff) {
    throw new Error("Không tìm thấy nhân viên.");
  }

  const fields: string[] = [];
  const values: unknown[] = [];

  if (input.ho_ten !== undefined) {
    values.push(input.ho_ten.trim());
    fields.push(`ho_ten = $${values.length}`);
  }

  if (input.email !== undefined) {
    values.push(input.email?.trim() || null);
    fields.push(`email = $${values.length}`);
  }

  if (input.so_dien_thoai !== undefined) {
    values.push(input.so_dien_thoai?.trim() || null);
    fields.push(`so_dien_thoai = $${values.length}`);
  }

  if (input.trang_thai !== undefined) {
    values.push(input.trang_thai);
    fields.push(`trang_thai = $${values.length}`);
  }

  if (!fields.length) {
    return { success: true };
  }

  values.push(staffId);

  await execute(
    `
      UPDATE tai_khoan
      SET ${fields.join(", ")}, ngay_cap_nhat = NOW()
      WHERE id = $${values.length} AND vai_tro = 'nhan_vien'
    `,
    values,
  );

  return { success: true };
}
