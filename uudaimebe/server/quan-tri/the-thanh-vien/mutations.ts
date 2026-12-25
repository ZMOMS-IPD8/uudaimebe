import "server-only";

import { ensureAdmin, queryOne } from "../shared";

export async function cancelAdminMemberCard(cardId: string, reason: string) {
  await ensureAdmin();

  const normalizedReason = reason.trim();

  if (!cardId) {
    throw new Error("Mã thẻ thành viên không hợp lệ.");
  }

  if (!normalizedReason) {
    throw new Error("Vui lòng nhập lý do hủy thẻ.");
  }

  if (normalizedReason.length > 1000) {
    throw new Error("Lý do hủy không được vượt quá 1.000 ký tự.");
  }

  const updatedCard = await queryOne<{ id: string }>(
    `
      UPDATE the_thanh_vien
      SET
        trang_thai = 'da_huy',
        ly_do_huy = $1
      WHERE
        id = $2
        AND trang_thai <> 'da_huy'
      RETURNING id
    `,
    [normalizedReason, cardId],
  );

  if (updatedCard) {
    return { success: true };
  }

  const existingCard = await queryOne<{
    id: string;
    trang_thai: string;
  }>(
    `
      SELECT id, trang_thai
      FROM the_thanh_vien
      WHERE id = $1
      LIMIT 1
    `,
    [cardId],
  );

  if (!existingCard) {
    throw new Error("Không tìm thấy thẻ thành viên.");
  }

  if (existingCard.trang_thai === "da_huy") {
    throw new Error("Thẻ đã được hủy trước đó.");
  }

  throw new Error("Không thể hủy thẻ thành viên. Vui lòng thử lại.");
}
