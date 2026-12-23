import "server-only";

import { db } from "@/lib/db";
import { requireOrderManager } from "./auth";

export class OrderManagerOrderError extends Error {
  code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = "OrderManagerOrderError";
    this.code = code;
  }
}

export type OrderManagerOrderStatus =
  | "cho_xu_ly"
  | "da_xac_nhan"
  | "dang_giao"
  | "giao_thanh_cong"
  | "da_huy"
  | "tu_choi";

export type OrderManagerOrder = {
  id: string;
  ma_don_giao: string;
  thanh_vien_id: string;
  ten_thanh_vien: string;
  so_dien_thoai_thanh_vien: string | null;
  ten_nguoi_nhan: string;
  so_dien_thoai_nhan: string;
  tinh_thanh: string | null;
  phuong_xa: string | null;
  dia_chi_cu_the: string;
  chi_tiet_dia_chi: string | null;
  trang_thai: OrderManagerOrderStatus;
  don_vi_van_chuyen: string | null;
  ma_van_don: string | null;
  ngay_tao: string;
  ngay_cap_nhat: string;
  ngay_xac_nhan: string | null;
  ngay_gui_hang: string | null;
  ngay_giao_thanh_cong: string | null;
  ngay_huy: string | null;
  ngay_tu_choi: string | null;
  ly_do_huy: string | null;
  ly_do_tu_choi: string | null;
  tong_so_san_pham: number;
  tong_so_luong: number;
};

export type OrderManagerActivatedCard = {
  id: string;
  ten_mau_the_luu: string | null;
  ten_the: string;
  ma_the: string | null;
  anh_the: string | null;
  trang_thai: string;
  ngay_kich_hoat: string | null;
  anh_minh_chung_kich_hoat: string | null;
};

export type OrderManagerOrderDetail = OrderManagerOrder & {
  ghi_chu_giao_hang: string | null;
  ghi_chu_noi_bo: string | null;
  activated_card: OrderManagerActivatedCard | null;
  items: {
    id: string;
    san_pham_id: string | null;
    ten_san_pham_luu: string;
    anh_san_pham_luu: string | null;
    so_luong: number;
  }[];
};

type OrderAction =
  | { action: "approve" }
  | { action: "reject"; reason: string }
  | { action: "ship"; carrier: string; trackingCode: string }
  | { action: "edit_shipping"; carrier: string; trackingCode: string }
  | { action: "deliver" }
  | { action: "delivery_failed"; reason: string };

export async function getOrderManagerDashboard() {
  await requireOrderManager();

  const result = await db.query<{
    trang_thai: OrderManagerOrderStatus;
    so_luong: string;
  }>(
    `
      SELECT trang_thai, COUNT(*)::text AS so_luong
      FROM public.don_giao_hang
      GROUP BY trang_thai
    `,
  );

  const counts: Record<OrderManagerOrderStatus, number> = {
    cho_xu_ly: 0,
    da_xac_nhan: 0,
    dang_giao: 0,
    giao_thanh_cong: 0,
    da_huy: 0,
    tu_choi: 0,
  };

  for (const row of result.rows) {
    if (row.trang_thai in counts) {
      counts[row.trang_thai] = Number(row.so_luong);
    }
  }

  return counts;
}

export async function getOrderManagerOrders(input?: {
  search?: string;
  status?: string;
}) {
  await requireOrderManager();

  const search = input?.search?.trim() ?? "";
  const status = input?.status?.trim() ?? "";

  const result = await db.query<OrderManagerOrder>(
    `
      SELECT
        dg.id,
        dg.ma_don_giao,
        dg.thanh_vien_id,
        COALESCE(tk.ho_ten, '') AS ten_thanh_vien,
        tk.so_dien_thoai AS so_dien_thoai_thanh_vien,
        dg.ten_nguoi_nhan,
        dg.so_dien_thoai_nhan,
        dg.tinh_thanh,
        dg.phuong_xa,
        dg.dia_chi_cu_the,
        dg.chi_tiet_dia_chi,
        dg.trang_thai,
        dg.don_vi_van_chuyen,
        dg.ma_van_don,
        dg.ngay_tao,
        dg.ngay_cap_nhat,
        dg.ngay_xac_nhan,
        dg.ngay_gui_hang,
        dg.ngay_giao_thanh_cong,
        dg.ngay_huy,
        dg.ngay_tu_choi,
        dg.ly_do_huy,
        dg.ly_do_tu_choi,
        COUNT(DISTINCT ct.id)::int AS tong_so_san_pham,
        COALESCE(SUM(ct.so_luong), 0)::int AS tong_so_luong
      FROM public.don_giao_hang dg
      LEFT JOIN public.thanh_vien tv
        ON tv.id = dg.thanh_vien_id
      LEFT JOIN public.tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      LEFT JOIN public.chi_tiet_don_giao_hang ct
        ON ct.don_giao_hang_id = dg.id
      WHERE
        (
          $1 = ''
          OR dg.ma_don_giao ILIKE '%' || $1 || '%'
          OR COALESCE(tk.ho_ten, '') ILIKE '%' || $1 || '%'
          OR dg.ten_nguoi_nhan ILIKE '%' || $1 || '%'
          OR dg.so_dien_thoai_nhan ILIKE '%' || $1 || '%'
          OR COALESCE(tk.so_dien_thoai, '') ILIKE '%' || $1 || '%'
        )
        AND ($2 = '' OR dg.trang_thai = $2)
      GROUP BY dg.id, tk.ho_ten, tk.so_dien_thoai
      ORDER BY dg.ngay_tao DESC
      LIMIT 200
    `,
    [search, status],
  );

  return result.rows;
}

export async function getOrderManagerOrderDetail(
  orderId: string,
): Promise<OrderManagerOrderDetail> {
  await requireOrderManager();

  const orderResult = await db.query<OrderManagerOrderDetail>(
    `
      SELECT
        dg.id,
        dg.ma_don_giao,
        dg.thanh_vien_id,
        COALESCE(tk.ho_ten, '') AS ten_thanh_vien,
        tk.so_dien_thoai AS so_dien_thoai_thanh_vien,
        dg.ten_nguoi_nhan,
        dg.so_dien_thoai_nhan,
        dg.tinh_thanh,
        dg.phuong_xa,
        dg.dia_chi_cu_the,
        dg.chi_tiet_dia_chi,
        dg.trang_thai,
        dg.don_vi_van_chuyen,
        dg.ma_van_don,
        dg.ghi_chu_giao_hang,
        dg.ghi_chu_noi_bo,
        dg.ngay_tao,
        dg.ngay_cap_nhat,
        dg.ngay_xac_nhan,
        dg.ngay_gui_hang,
        dg.ngay_giao_thanh_cong,
        dg.ngay_huy,
        dg.ngay_tu_choi,
        dg.ly_do_huy,
        dg.ly_do_tu_choi,
        COUNT(DISTINCT ct.id)::int AS tong_so_san_pham,
        COALESCE(SUM(ct.so_luong), 0)::int AS tong_so_luong
      FROM public.don_giao_hang dg
      LEFT JOIN public.thanh_vien tv
        ON tv.id = dg.thanh_vien_id
      LEFT JOIN public.tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      LEFT JOIN public.chi_tiet_don_giao_hang ct
        ON ct.don_giao_hang_id = dg.id
      WHERE dg.id = $1
      GROUP BY dg.id, tk.ho_ten, tk.so_dien_thoai
      LIMIT 1
    `,
    [orderId],
  );

  const order = orderResult.rows[0];

  if (!order) {
    throw new OrderManagerOrderError(
      "Không tìm thấy đơn hàng.",
      "ORDER_NOT_FOUND",
    );
  }

  const [itemResult, cardResult] = await Promise.all([
    db.query<OrderManagerOrderDetail["items"][number]>(
      `
        SELECT
          id,
          san_pham_id,
          ten_san_pham_luu,
          anh_san_pham_luu,
          so_luong
        FROM public.chi_tiet_don_giao_hang
        WHERE don_giao_hang_id = $1
        ORDER BY ngay_tao ASC
      `,
      [orderId],
    ),

    db.query<OrderManagerActivatedCard>(
      `
        SELECT
          tt.id,
          tt.ten_mau_the_luu,
          COALESCE(mt.ten_the, tt.ten_mau_the_luu, '') AS ten_the,
          mt.ma_the,
          mt.anh_the,
          tt.trang_thai,
          tt.ngay_kich_hoat,
          tt.anh_minh_chung_kich_hoat
        FROM public.don_giao_hang dg
        INNER JOIN public.the_thanh_vien tt
          ON tt.id = dg.the_thanh_vien_id
        LEFT JOIN public.mau_the_thanh_vien mt
          ON mt.id = tt.mau_the_id
        WHERE dg.id = $1
        LIMIT 1
      `,
      [orderId],
    ),
  ]);

  return {
    ...order,
    activated_card: cardResult.rows[0] ?? null,
    items: itemResult.rows,
  };
}

async function updateReservedQuantities(
  orderId: string,
  mode: "release" | "complete",
) {
  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const items = await client.query<{
      quyen_loi_the_thanh_vien_id: string;
      so_luong: number;
    }>(
      `
        SELECT
          quyen_loi_the_thanh_vien_id,
          so_luong
        FROM public.chi_tiet_don_giao_hang
        WHERE don_giao_hang_id = $1
        FOR UPDATE
      `,
      [orderId],
    );

    if (items.rows.length === 0) {
      throw new OrderManagerOrderError(
        "Đơn hàng không có sản phẩm.",
        "ORDER_ITEMS_NOT_FOUND",
      );
    }

    for (const item of items.rows) {
      const result =
        mode === "release"
          ? await client.query(
              `
                UPDATE public.quyen_loi_the_thanh_vien
                SET so_luong_da_dat = so_luong_da_dat - $1
                WHERE id = $2
                  AND so_luong_da_dat >= $1
              `,
              [item.so_luong, item.quyen_loi_the_thanh_vien_id],
            )
          : await client.query(
              `
                UPDATE public.quyen_loi_the_thanh_vien
                SET
                  so_luong_da_dat = so_luong_da_dat - $1,
                  so_luong_da_giao = so_luong_da_giao + $1
                WHERE id = $2
                  AND so_luong_da_dat >= $1
              `,
              [item.so_luong, item.quyen_loi_the_thanh_vien_id],
            );

      if (result.rowCount !== 1) {
        throw new OrderManagerOrderError(
          "Số lượng quyền lợi không hợp lệ hoặc đã được xử lý.",
          "BENEFIT_UPDATE_FAILED",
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
}

export async function updateOrderManagerOrder(
  orderId: string,
  input: OrderAction,
) {
  await requireOrderManager();

  const client = await db.connect();

  try {
    await client.query("BEGIN");

    const orderResult = await client.query<{
      id: string;
      trang_thai: OrderManagerOrderStatus;
    }>(
      `
        SELECT id, trang_thai
        FROM public.don_giao_hang
        WHERE id = $1
        FOR UPDATE
      `,
      [orderId],
    );

    const order = orderResult.rows[0];

    if (!order) {
      throw new OrderManagerOrderError(
        "Không tìm thấy đơn hàng.",
        "ORDER_NOT_FOUND",
      );
    }

    if (input.action === "approve") {
      if (order.trang_thai !== "cho_xu_ly") {
        throw new OrderManagerOrderError(
          "Chỉ có thể duyệt đơn đang chờ xử lý.",
          "INVALID_STATUS",
        );
      }

      await client.query(
        `
          UPDATE public.don_giao_hang
          SET
            trang_thai = 'da_xac_nhan',
            ngay_xac_nhan = NOW(),
            ngay_cap_nhat = NOW()
          WHERE id = $1
        `,
        [orderId],
      );
    }

    if (input.action === "reject") {
      if (order.trang_thai !== "cho_xu_ly") {
        throw new OrderManagerOrderError(
          "Chỉ có thể từ chối đơn đang chờ xử lý.",
          "INVALID_STATUS",
        );
      }

      const reason = input.reason.trim();

      if (!reason) {
        throw new OrderManagerOrderError(
          "Vui lòng nhập lý do từ chối.",
          "REASON_REQUIRED",
        );
      }

      const items = await client.query<{
        quyen_loi_the_thanh_vien_id: string;
        so_luong: number;
      }>(
        `
          SELECT
            quyen_loi_the_thanh_vien_id,
            so_luong
          FROM public.chi_tiet_don_giao_hang
          WHERE don_giao_hang_id = $1
          FOR UPDATE
        `,
        [orderId],
      );

      for (const item of items.rows) {
        const result = await client.query(
          `
            UPDATE public.quyen_loi_the_thanh_vien
            SET so_luong_da_dat = so_luong_da_dat - $1
            WHERE id = $2
              AND so_luong_da_dat >= $1
          `,
          [item.so_luong, item.quyen_loi_the_thanh_vien_id],
        );

        if (result.rowCount !== 1) {
          throw new OrderManagerOrderError(
            "Không thể hoàn lại số lượng quyền lợi.",
            "BENEFIT_UPDATE_FAILED",
          );
        }
      }

      await client.query(
        `
          UPDATE public.don_giao_hang
          SET
            trang_thai = 'tu_choi',
            ly_do_tu_choi = $2,
            ngay_tu_choi = NOW(),
            ngay_cap_nhat = NOW()
          WHERE id = $1
        `,
        [orderId, reason],
      );
    }

    if (input.action === "ship") {
      if (order.trang_thai !== "da_xac_nhan") {
        throw new OrderManagerOrderError(
          "Chỉ có thể gửi hàng sau khi đơn đã được xác nhận.",
          "INVALID_STATUS",
        );
      }

      const carrier = input.carrier.trim();
      const trackingCode = input.trackingCode.trim();

      if (!carrier || !trackingCode) {
        throw new OrderManagerOrderError(
          "Vui lòng nhập hãng vận chuyển và mã vận đơn.",
          "SHIPPING_INFO_REQUIRED",
        );
      }

      await client.query(
        `
          UPDATE public.don_giao_hang
          SET
            trang_thai = 'dang_giao',
            don_vi_van_chuyen = $2,
            ma_van_don = $3,
            ngay_gui_hang = NOW(),
            ngay_cap_nhat = NOW()
          WHERE id = $1
        `,
        [orderId, carrier, trackingCode],
      );
    }

    if (input.action === "edit_shipping") {
      if (order.trang_thai !== "dang_giao") {
        throw new OrderManagerOrderError(
          "Chỉ có thể chỉnh sửa thông tin vận chuyển khi đơn đang giao.",
          "INVALID_STATUS",
        );
      }

      const carrier = input.carrier.trim();
      const trackingCode = input.trackingCode.trim();

      if (!carrier || !trackingCode) {
        throw new OrderManagerOrderError(
          "Vui lòng nhập đầy đủ hãng vận chuyển và mã vận đơn.",
          "SHIPPING_INFO_REQUIRED",
        );
      }

      await client.query(
        `
          UPDATE public.don_giao_hang
          SET
            don_vi_van_chuyen = $2,
            ma_van_don = $3,
            ngay_cap_nhat = NOW()
          WHERE id = $1
        `,
        [orderId, carrier, trackingCode],
      );
    }

    if (input.action === "deliver") {
      if (order.trang_thai !== "dang_giao") {
        throw new OrderManagerOrderError(
          "Chỉ có thể xác nhận giao thành công khi đơn đang giao.",
          "INVALID_STATUS",
        );
      }

      const items = await client.query<{
        quyen_loi_the_thanh_vien_id: string;
        so_luong: number;
      }>(
        `
          SELECT
            quyen_loi_the_thanh_vien_id,
            so_luong
          FROM public.chi_tiet_don_giao_hang
          WHERE don_giao_hang_id = $1
          FOR UPDATE
        `,
        [orderId],
      );

      for (const item of items.rows) {
        const result = await client.query(
          `
            UPDATE public.quyen_loi_the_thanh_vien
            SET
              so_luong_da_dat = so_luong_da_dat - $1,
              so_luong_da_giao = so_luong_da_giao + $1
            WHERE id = $2
              AND so_luong_da_dat >= $1
          `,
          [item.so_luong, item.quyen_loi_the_thanh_vien_id],
        );

        if (result.rowCount !== 1) {
          throw new OrderManagerOrderError(
            "Số lượng quyền lợi không hợp lệ hoặc đã được xử lý.",
            "BENEFIT_UPDATE_FAILED",
          );
        }
      }

      await client.query(
        `
          UPDATE public.don_giao_hang
          SET
            trang_thai = 'giao_thanh_cong',
            ngay_giao_thanh_cong = NOW(),
            ngay_cap_nhat = NOW()
          WHERE id = $1
        `,
        [orderId],
      );
    }

    if (input.action === "delivery_failed") {
      if (order.trang_thai !== "dang_giao") {
        throw new OrderManagerOrderError(
          "Chỉ có thể hủy đơn khi đơn đang giao.",
          "INVALID_STATUS",
        );
      }

      const reason = input.reason.trim();

      if (!reason) {
        throw new OrderManagerOrderError(
          "Vui lòng nhập lý do giao hàng không thành công.",
          "REASON_REQUIRED",
        );
      }

      const items = await client.query<{
        quyen_loi_the_thanh_vien_id: string;
        so_luong: number;
      }>(
        `
          SELECT
            quyen_loi_the_thanh_vien_id,
            so_luong
          FROM public.chi_tiet_don_giao_hang
          WHERE don_giao_hang_id = $1
          FOR UPDATE
        `,
        [orderId],
      );

      for (const item of items.rows) {
        const result = await client.query(
          `
            UPDATE public.quyen_loi_the_thanh_vien
            SET so_luong_da_dat = so_luong_da_dat - $1
            WHERE id = $2
              AND so_luong_da_dat >= $1
          `,
          [item.so_luong, item.quyen_loi_the_thanh_vien_id],
        );

        if (result.rowCount !== 1) {
          throw new OrderManagerOrderError(
            "Không thể hoàn lại số lượng quyền lợi.",
            "BENEFIT_UPDATE_FAILED",
          );
        }
      }

      await client.query(
        `
          UPDATE public.don_giao_hang
          SET
            trang_thai = 'da_huy',
            ly_do_huy = $2,
            ngay_huy = NOW(),
            ngay_cap_nhat = NOW()
          WHERE id = $1
        `,
        [orderId, reason],
      );
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  return {
    success: true,
    order: await getOrderManagerOrderDetail(orderId),
  };
}
