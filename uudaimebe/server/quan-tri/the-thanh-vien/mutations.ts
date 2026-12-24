import "server-only";

import { ensureAdmin, execute, queryOne } from "../shared";

export async function cancelAdminMemberCard(cardId: string, reason: string) {
  await ensureAdmin();

  const card = await queryOne<{ id: string; trang_thai: string }>(
    `
      SELECT id, trang_thai
      FROM the_thanh_vien
      WHERE id = $1
      LIMIT 1
    `,
    [cardId],
  );

  if (!card) {
    throw new Error("Không tìm thấy thẻ thành viên.");
  }

  if (card.trang_thai === "da_huy") {
    throw new Error("Thẻ đã được hủy trước đó.");
  }

  await execute(
    `
      UPDATE the_thanh_vien
      SET trang_thai = 'da_huy',
          ly_do_huy = $1
      WHERE id = $2
    `,
    [reason.trim(), cardId],
  );

  return { success: true };
}
