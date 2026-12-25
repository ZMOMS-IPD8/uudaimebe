import "server-only";

import { ensureAdmin, queryOne } from "../shared";

import type { UpdateAdminMemberInput } from "./types";

export async function updateAdminMember(
  memberId: string,
  input: UpdateAdminMemberInput,
) {
  await ensureAdmin();

  const member = await queryOne<{ tai_khoan_id: string }>(
    `
      SELECT tai_khoan_id
      FROM thanh_vien
      WHERE id = $1
      LIMIT 1
    `,
    [memberId],
  );

  if (!member) {
    throw new Error("Không tìm thấy thành viên.");
  }

  const accountFields: string[] = [];
  const memberFields: string[] = [];
  const values: unknown[] = [];

  if (input.ho_ten !== undefined) {
    values.push(input.ho_ten.trim());
    accountFields.push(`ho_ten = $${values.length}`);
  }

  if (input.email !== undefined) {
    values.push(input.email?.trim() || null);
    accountFields.push(`email = $${values.length}`);
  }

  if (input.so_dien_thoai !== undefined) {
    values.push(input.so_dien_thoai?.trim() || null);
    accountFields.push(`so_dien_thoai = $${values.length}`);
  }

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
      values.push(input[field]);
      memberFields.push(`${field} = $${values.length}`);
    }
  }

  if (accountFields.length === 0 && memberFields.length === 0) {
    throw new Error("Không có thông tin cần cập nhật.");
  }

  values.push(member.tai_khoan_id);
  const accountIdParam = values.length;

  values.push(memberId);
  const memberIdParam = values.length;

  const accountUpdate = accountFields.length
    ? `
        UPDATE tai_khoan
        SET ${accountFields.join(", ")},
            ngay_cap_nhat = NOW()
        WHERE id = $${accountIdParam}
        RETURNING id
      `
    : `
        SELECT id
        FROM tai_khoan
        WHERE id = $${accountIdParam}
      `;

  const memberUpdate = memberFields.length
    ? `
        UPDATE thanh_vien
        SET ${memberFields.join(", ")},
            ngay_cap_nhat = NOW()
        WHERE id = $${memberIdParam}
        RETURNING id
      `
    : `
        SELECT id
        FROM thanh_vien
        WHERE id = $${memberIdParam}
      `;

  const result = await queryOne<{ id: string }>(
    `
      WITH updated_account AS (
        ${accountUpdate}
      ),
      updated_member AS (
        ${memberUpdate}
      )
      SELECT updated_member.id
      FROM updated_member
      INNER JOIN updated_account ON TRUE
    `,
    values,
  );

  if (!result) {
    throw new Error("Không thể cập nhật thông tin thành viên.");
  }

  return { success: true };
}

export async function setAdminMemberStatus(memberId: string, active: boolean) {
  await ensureAdmin();

  const result = await queryOne<{ id: string }>(
    `
      UPDATE thanh_vien
      SET trang_thai = $1,
          ngay_cap_nhat = NOW()
      WHERE id = $2
      RETURNING id
    `,
    [active, memberId],
  );

  if (!result) {
    throw new Error("Không tìm thấy thành viên.");
  }

  return { success: true };
}
