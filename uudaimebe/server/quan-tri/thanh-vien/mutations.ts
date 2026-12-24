import "server-only";

import { ensureAdmin, execute, queryOne } from "../shared";

import type { UpdateAdminMemberInput } from "./types";

export async function updateAdminMember(
  memberId: string,
  input: UpdateAdminMemberInput,
) {
  await ensureAdmin();

  const member = await queryOne<{ tai_khoan_id: string }>(
    `SELECT tai_khoan_id FROM thanh_vien WHERE id = $1 LIMIT 1`,
    [memberId],
  );

  if (!member) {
    throw new Error("Không tìm thấy thành viên.");
  }

  const accountFields: string[] = [];
  const accountValues: unknown[] = [];

  if (input.ho_ten !== undefined) {
    accountValues.push(input.ho_ten.trim());
    accountFields.push(`ho_ten = $${accountValues.length}`);
  }

  if (input.email !== undefined) {
    accountValues.push(input.email?.trim() || null);
    accountFields.push(`email = $${accountValues.length}`);
  }

  if (input.so_dien_thoai !== undefined) {
    accountValues.push(input.so_dien_thoai?.trim() || null);
    accountFields.push(`so_dien_thoai = $${accountValues.length}`);
  }

  if (accountFields.length) {
    accountValues.push(member.tai_khoan_id);

    await execute(
      `
        UPDATE tai_khoan
        SET ${accountFields.join(", ")}, ngay_cap_nhat = NOW()
        WHERE id = $${accountValues.length}
      `,
      accountValues,
    );
  }

  const memberFields: string[] = [];
  const memberValues: unknown[] = [];

  const fields: (keyof UpdateAdminMemberInput)[] = [
    "loai_thanh_vien",
    "ngay_du_sinh",
    "ngay_sinh_cua_be",
    "tinh_thanh_dang_song",
    "ghi_chu",
    "trang_thai",
  ];

  for (const field of fields) {
    if (input[field] !== undefined) {
      memberValues.push(input[field]);
      memberFields.push(`${field} = $${memberValues.length}`);
    }
  }

  if (memberFields.length) {
    memberValues.push(memberId);

    await execute(
      `
        UPDATE thanh_vien
        SET ${memberFields.join(", ")}, ngay_cap_nhat = NOW()
        WHERE id = $${memberValues.length}
      `,
      memberValues,
    );
  }

  return { success: true };
}

export async function setAdminMemberStatus(memberId: string, active: boolean) {
  await ensureAdmin();

  const result = await execute(
    `
      UPDATE thanh_vien
      SET trang_thai = $1, ngay_cap_nhat = NOW()
      WHERE id = $2
    `,
    [active, memberId],
  );

  if (!result.rowCount) {
    throw new Error("Không tìm thấy thành viên.");
  }

  return { success: true };
}
