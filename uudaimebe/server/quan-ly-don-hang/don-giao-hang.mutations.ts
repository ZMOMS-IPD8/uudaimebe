import "server-only";

import type { PoolClient } from "pg";

import { db } from "@/lib/db";
import { requireOrderManager } from "./auth";
import { getOrderManagerOrderDetail } from "./don-giao-hang.queries";

import type {
  OrderManagerOrderAction,
  OrderManagerOrderItem,
  OrderManagerOrderStatus,
} from "./don-giao-hang.types";

export class OrderManagerOrderMutationError extends Error {
  code: string;

  constructor(message: string, code = "ORDER_MUTATION_ERROR") {
    super(message);
    this.name = "OrderManagerOrderMutationError";
    this.code = code;
  }
}

type LockedOrder = {
  id: string;
  trang_thai: OrderManagerOrderStatus;
};

async function getLockedItems(
  client: PoolClient,
  orderId: string,
): Promise<OrderManagerOrderItem[]> {
  const result = await client.query<OrderManagerOrderItem>(
    `
      SELECT
        id,
        quyen_loi_the_thanh_vien_id,
        san_pham_id,
        ma_san_pham_luu,
        ten_san_pham_luu,
        anh_san_pham_luu,
        so_luong
      FROM chi_tiet_don_giao_hang
      WHERE don_giao_hang_id = $1
      ORDER BY id
      FOR UPDATE
    `,
    [orderId],
  );

  if (result.rows.length === 0) {
    throw new OrderManagerOrderMutationError(
      "Đơn hàng không có sản phẩm.",
      "ORDER_ITEMS_NOT_FOUND",
    );
  }

  return result.rows;
}

async function releaseReservedQuantities(
  client: PoolClient,
  items: OrderManagerOrderItem[],
) {
  for (const item of items) {
    const result = await client.query(
      `
        UPDATE quyen_loi_the_thanh_vien
        SET so_luong_da_dat = so_luong_da_dat - $1
        WHERE id = $2
          AND so_luong_da_dat >= $1
      `,
      [item.so_luong, item.quyen_loi_the_thanh_vien_id],
    );

    if (result.rowCount !== 1) {
      throw new OrderManagerOrderMutationError(
        `Không thể hoàn số lượng quyền lợi của sản phẩm "${item.ten_san_pham_luu}".`,
        "RESERVED_QUANTITY_UPDATE_FAILED",
      );
    }
  }
}

async function completeDeliveredQuantities(
  client: PoolClient,
  items: OrderManagerOrderItem[],
) {
  for (const item of items) {
    const result = await client.query(
      `
        UPDATE quyen_loi_the_thanh_vien
        SET
          so_luong_da_dat = so_luong_da_dat - $1,
          so_luong_da_giao = so_luong_da_giao + $1
        WHERE id = $2
          AND so_luong_da_dat >= $1
          AND so_luong_da_giao + $1 <= so_luong
      `,
      [item.so_luong, item.quyen_loi_the_thanh_vien_id],
    );

    if (result.rowCount !== 1) {
      throw new OrderManagerOrderMutationError(
        `Không thể cập nhật số lượng đã giao của sản phẩm "${item.ten_san_pham_luu}".`,
        "DELIVERED_QUANTITY_UPDATE_FAILED",
      );
    }
  }
}

function validateReason(reason: string) {
  const value = reason.trim();

  if (!value) {
    throw new OrderManagerOrderMutationError(
      "Vui lòng nhập lý do.",
      "REASON_REQUIRED",
    );
  }

  if (value.length > 2000) {
    throw new OrderManagerOrderMutationError(
      "Lý do không được vượt quá 2.000 ký tự.",
      "REASON_TOO_LONG",
    );
  }

  return value;
}

function validateShippingInfo(carrier: string, trackingCode: string) {
  const normalizedCarrier = carrier.trim();
  const normalizedTrackingCode = trackingCode.trim();

  if (!normalizedCarrier || !normalizedTrackingCode) {
    throw new OrderManagerOrderMutationError(
      "Vui lòng nhập đơn vị vận chuyển và mã vận đơn.",
      "SHIPPING_INFO_REQUIRED",
    );
  }

  if (normalizedCarrier.length > 150 || normalizedTrackingCode.length > 150) {
    throw new OrderManagerOrderMutationError(
      "Thông tin vận chuyển không được vượt quá 150 ký tự.",
      "SHIPPING_INFO_TOO_LONG",
    );
  }

  return {
    carrier: normalizedCarrier,
    trackingCode: normalizedTrackingCode,
  };
}

function ensureStatus(
  currentStatus: OrderManagerOrderStatus,
  expectedStatus: OrderManagerOrderStatus,
) {
  if (currentStatus !== expectedStatus) {
    throw new OrderManagerOrderMutationError(
      "Trạng thái đơn hàng hiện tại không cho phép thực hiện thao tác này.",
      "INVALID_STATUS",
    );
  }
}

export async function updateOrderManagerOrder(
  orderId: string,
  action: OrderManagerOrderAction,
) {
  await requireOrderManager();

  if (!orderId) {
    throw new OrderManagerOrderMutationError(
      "Thiếu mã đơn hàng.",
      "ORDER_ID_REQUIRED",
    );
  }

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const orderResult = await client.query<LockedOrder>(
      `
        SELECT id, trang_thai
        FROM don_giao_hang
        WHERE id = $1
        FOR UPDATE
      `,
      [orderId],
    );

    const order = orderResult.rows[0];

    if (!order) {
      throw new OrderManagerOrderMutationError(
        "Không tìm thấy đơn hàng.",
        "ORDER_NOT_FOUND",
      );
    }

    switch (action.type) {
      case "approve": {
        ensureStatus(order.trang_thai, "cho_xu_ly");

        const cardResult = await client.query<{
          id: string;
          trang_thai: string;
          anh_minh_chung_kich_hoat: string | null;
        }>(
          `
            SELECT
              id,
              trang_thai,
              anh_minh_chung_kich_hoat
            FROM the_thanh_vien
            WHERE id = (
              SELECT the_thanh_vien_id
              FROM don_giao_hang
              WHERE id = $1
            )
            FOR UPDATE
          `,
          [orderId],
        );

        const card = cardResult.rows[0];

        if (
          !card ||
          card.trang_thai !== "da_kich_hoat" ||
          !card.anh_minh_chung_kich_hoat?.trim()
        ) {
          throw new OrderManagerOrderMutationError(
            "Thẻ thành viên chưa được kích hoạt hoặc chưa có hình ảnh minh chứng.",
            "ACTIVATED_CARD_PROOF_REQUIRED",
          );
        }

        await client.query(
          `
            UPDATE don_giao_hang
            SET
              trang_thai = 'da_xac_nhan',
              ngay_xac_nhan = NOW(),
              ngay_cap_nhat = NOW()
            WHERE id = $1
          `,
          [orderId],
        );

        break;
      }

      case "reject": {
        ensureStatus(order.trang_thai, "cho_xu_ly");

        const reason = validateReason(action.reason);
        const items = await getLockedItems(client, orderId);

        await releaseReservedQuantities(client, items);

        await client.query(
          `
            UPDATE don_giao_hang
            SET
              trang_thai = 'tu_choi',
              ly_do_tu_choi = $2,
              ngay_tu_choi = NOW(),
              ngay_cap_nhat = NOW()
            WHERE id = $1
          `,
          [orderId, reason],
        );

        break;
      }

      case "ship": {
        ensureStatus(order.trang_thai, "da_xac_nhan");

        const shipping = validateShippingInfo(
          action.carrier,
          action.trackingCode,
        );

        await client.query(
          `
            UPDATE don_giao_hang
            SET
              trang_thai = 'dang_giao',
              don_vi_van_chuyen = $2,
              ma_van_don = $3,
              ghi_chu_giao_hang = $4,
              ngay_gui_hang = NOW(),
              ngay_cap_nhat = NOW()
            WHERE id = $1
          `,
          [
            orderId,
            shipping.carrier,
            shipping.trackingCode,
            action.shippingNote?.trim() || null,
          ],
        );

        break;
      }

      case "edit_shipping": {
        ensureStatus(order.trang_thai, "dang_giao");

        const shipping = validateShippingInfo(
          action.carrier,
          action.trackingCode,
        );

        await client.query(
          `
            UPDATE don_giao_hang
            SET
              don_vi_van_chuyen = $2,
              ma_van_don = $3,
              ghi_chu_giao_hang = $4,
              ngay_cap_nhat = NOW()
            WHERE id = $1
          `,
          [
            orderId,
            shipping.carrier,
            shipping.trackingCode,
            action.shippingNote?.trim() || null,
          ],
        );

        break;
      }

      case "deliver": {
        ensureStatus(order.trang_thai, "dang_giao");

        const items = await getLockedItems(client, orderId);

        await completeDeliveredQuantities(client, items);

        await client.query(
          `
            UPDATE don_giao_hang
            SET
              trang_thai = 'giao_thanh_cong',
              ngay_giao_thanh_cong = NOW(),
              ngay_cap_nhat = NOW()
            WHERE id = $1
          `,
          [orderId],
        );

        break;
      }

      case "delivery_failed": {
        ensureStatus(order.trang_thai, "dang_giao");

        const reason = validateReason(action.reason);
        const items = await getLockedItems(client, orderId);

        await releaseReservedQuantities(client, items);

        await client.query(
          `
            UPDATE don_giao_hang
            SET
              trang_thai = 'da_huy',
              ly_do_huy = $2,
              ngay_huy = NOW(),
              ngay_cap_nhat = NOW()
            WHERE id = $1
          `,
          [orderId, reason],
        );

        break;
      }

      default: {
        const exhaustiveCheck: never = action;

        throw new OrderManagerOrderMutationError(
          `Thao tác không hợp lệ: ${String(exhaustiveCheck)}`,
          "INVALID_ACTION",
        );
      }
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  const updatedOrder = await getOrderManagerOrderDetail(orderId);

  if (!updatedOrder) {
    throw new OrderManagerOrderMutationError(
      "Không tìm thấy đơn hàng sau khi cập nhật.",
      "ORDER_NOT_FOUND_AFTER_UPDATE",
    );
  }

  return {
    success: true,
    order: updatedOrder,
  };
}
