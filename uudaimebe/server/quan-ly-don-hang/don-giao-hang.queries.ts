import "server-only";

import { db } from "@/lib/db";
import { requireOrderManager } from "./auth";

import {
  ORDER_MANAGER_ORDER_STATUSES,
  type OrderManagerDashboard,
  type OrderManagerOrder,
  type OrderManagerOrderDetail,
  type OrderManagerOrderItem,
  type OrderManagerOrderSearchInput,
  type OrderManagerOrderStatus,
  type OrderManagerOrderListResult,
  type OrderManagerActivatedCard,
} from "./don-giao-hang.types";

export class OrderManagerOrderQueryError extends Error {
  code: string;

  constructor(message: string, code = "ORDER_QUERY_ERROR") {
    super(message);
    this.name = "OrderManagerOrderQueryError";
    this.code = code;
  }
}

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const SORT_COLUMNS: Record<string, string> = {
  ngay_tao: "dg.ngay_tao",
  ma_don_giao: "dg.ma_don_giao",
  ten_nguoi_nhan: "dg.ten_nguoi_nhan",
  trang_thai: "dg.trang_thai",
};

function normalizePage(value?: number) {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : DEFAULT_PAGE;
}

function normalizeLimit(value?: number) {
  const limit = Number(value);
  return Number.isInteger(limit) && limit > 0
    ? Math.min(limit, MAX_LIMIT)
    : DEFAULT_LIMIT;
}

function validateDate(value?: string) {
  if (!value) return undefined;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new OrderManagerOrderQueryError(
      "Ngày lọc không hợp lệ.",
      "INVALID_DATE",
    );
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime())) {
    throw new OrderManagerOrderQueryError(
      "Ngày lọc không hợp lệ.",
      "INVALID_DATE",
    );
  }

  return value;
}

function normalizeStatus(value?: string): OrderManagerOrderStatus | undefined {
  if (!value) return undefined;

  if (
    !ORDER_MANAGER_ORDER_STATUSES.includes(value as OrderManagerOrderStatus)
  ) {
    throw new OrderManagerOrderQueryError(
      "Trạng thái đơn hàng không hợp lệ.",
      "INVALID_STATUS",
    );
  }

  return value as OrderManagerOrderStatus;
}

export async function getOrderManagerDashboard(): Promise<OrderManagerDashboard> {
  await requireOrderManager();

  const result = await db.query<{
    trang_thai: OrderManagerOrderStatus;
    so_luong: string;
  }>(
    `
      SELECT trang_thai, COUNT(*)::text AS so_luong
      FROM don_giao_hang
      GROUP BY trang_thai
    `,
  );

  const dashboard: OrderManagerDashboard = {
    total: 0,
    cho_xu_ly: 0,
    da_xac_nhan: 0,
    dang_giao: 0,
    giao_thanh_cong: 0,
    da_huy: 0,
    tu_choi: 0,
  };

  for (const row of result.rows) {
    const count = Number(row.so_luong);
    dashboard[row.trang_thai] = count;
    dashboard.total += count;
  }

  return dashboard;
}

export async function getOrderManagerOrders(
  input: OrderManagerOrderSearchInput = {},
): Promise<OrderManagerOrderListResult> {
  await requireOrderManager();

  const page = normalizePage(input.page);
  const limit = normalizeLimit(input.limit);
  const offset = (page - 1) * limit;

  const search = input.search?.trim();
  const carrier = input.carrier?.trim();
  const status = normalizeStatus(input.status);
  const fromDate = validateDate(input.fromDate);
  const toDate = validateDate(input.toDate);

  if (fromDate && toDate && fromDate > toDate) {
    throw new OrderManagerOrderQueryError(
      "Ngày bắt đầu không được lớn hơn ngày kết thúc.",
      "INVALID_DATE_RANGE",
    );
  }

  const conditions: string[] = [];
  const values: unknown[] = [];

  const addCondition = (sql: string, value: unknown) => {
    values.push(value);
    conditions.push(sql.replace("?", `$${values.length}`));
  };

  if (search) {
    values.push(search);
    const searchParam = `$${values.length}`;

    conditions.push(`(
      dg.ma_don_giao ILIKE '%' || ${searchParam} || '%'
      OR dg.ten_nguoi_nhan ILIKE '%' || ${searchParam} || '%'
      OR dg.so_dien_thoai_nhan ILIKE '%' || ${searchParam} || '%'
      OR COALESCE(tk.ho_ten, '') ILIKE '%' || ${searchParam} || '%'
      OR COALESCE(tk.so_dien_thoai, '') ILIKE '%' || ${searchParam} || '%'
      OR COALESCE(dg.ma_van_don, '') ILIKE '%' || ${searchParam} || '%'
    )`);
  }

  if (status) {
    addCondition("dg.trang_thai = ?", status);
  }

  if (carrier) {
    addCondition("dg.don_vi_van_chuyen ILIKE '%' || ? || '%'", carrier);
  }

  if (fromDate) {
    addCondition("dg.ngay_tao >= ?::date", fromDate);
  }

  if (toDate) {
    addCondition("dg.ngay_tao < (?::date + INTERVAL '1 day')", toDate);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const countResult = await db.query<{ total: string }>(
    `
      SELECT COUNT(*)::text AS total
      FROM don_giao_hang dg
      LEFT JOIN thanh_vien tv ON tv.id = dg.thanh_vien_id
      LEFT JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      ${whereClause}
    `,
    values,
  );

  const total = Number(countResult.rows[0]?.total ?? 0);
  const sortColumn = SORT_COLUMNS[input.sortBy ?? "ngay_tao"] ?? "dg.ngay_tao";
  const sortOrder = input.sortOrder === "asc" ? "ASC" : "DESC";

  const dataValues = [...values, limit, offset];
  const limitIndex = dataValues.length - 1;
  const offsetIndex = dataValues.length;

  const result = await db.query<OrderManagerOrder>(
    `
      SELECT
        dg.id,
        dg.ma_don_giao,
        dg.thanh_vien_id,
        dg.the_thanh_vien_id,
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
        dg.ngay_tao,
        dg.ngay_cap_nhat,
        dg.ngay_xac_nhan,
        dg.ngay_gui_hang,
        dg.ngay_giao_thanh_cong,
        dg.ngay_huy,
        dg.ngay_tu_choi,
        dg.ly_do_huy,
        dg.ghi_chu_noi_bo,
        dg.ly_do_tu_choi,
        tk.ho_ten AS ten_thanh_vien,
        tk.so_dien_thoai AS so_dien_thoai_thanh_vien,
        COALESCE(sp.tong_so_san_pham, 0)::int AS tong_so_san_pham,
        COALESCE(sp.tong_so_luong, 0)::int AS tong_so_luong
      FROM don_giao_hang dg
      LEFT JOIN thanh_vien tv ON tv.id = dg.thanh_vien_id
      LEFT JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      LEFT JOIN LATERAL (
        SELECT
          COUNT(*)::int AS tong_so_san_pham,
          COALESCE(SUM(ct.so_luong), 0)::int AS tong_so_luong
        FROM chi_tiet_don_giao_hang ct
        WHERE ct.don_giao_hang_id = dg.id
      ) sp ON TRUE
      ${whereClause}
      ORDER BY ${sortColumn} ${sortOrder}, dg.id DESC
      LIMIT $${limitIndex}
      OFFSET $${offsetIndex}
    `,
    dataValues,
  );

  return {
    data: result.rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getOrderManagerOrderDetail(
  orderId: string,
): Promise<OrderManagerOrderDetail | null> {
  await requireOrderManager();

  const orderResult = await db.query<OrderManagerOrder>(
    `
      SELECT
        dg.id,
        dg.ma_don_giao,
        dg.thanh_vien_id,
        dg.the_thanh_vien_id,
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
        dg.ngay_tao,
        dg.ngay_cap_nhat,
        dg.ngay_xac_nhan,
        dg.ngay_gui_hang,
        dg.ngay_giao_thanh_cong,
        dg.ngay_huy,
        dg.ngay_tu_choi,
        dg.ly_do_huy,
        dg.ghi_chu_noi_bo,
        dg.ly_do_tu_choi,
        tk.ho_ten AS ten_thanh_vien,
        tk.so_dien_thoai AS so_dien_thoai_thanh_vien,
        COALESCE(sp.tong_so_san_pham, 0)::int AS tong_so_san_pham,
        COALESCE(sp.tong_so_luong, 0)::int AS tong_so_luong
      FROM don_giao_hang dg
      LEFT JOIN thanh_vien tv ON tv.id = dg.thanh_vien_id
      LEFT JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      LEFT JOIN LATERAL (
        SELECT
          COUNT(*)::int AS tong_so_san_pham,
          COALESCE(SUM(ct.so_luong), 0)::int AS tong_so_luong
        FROM chi_tiet_don_giao_hang ct
        WHERE ct.don_giao_hang_id = dg.id
      ) sp ON TRUE
      WHERE dg.id = $1
      LIMIT 1
    `,
    [orderId],
  );

  const order = orderResult.rows[0];

  if (!order) return null;

  const [itemsResult, cardResult] = await Promise.all([
    db.query<OrderManagerOrderItem>(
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
        ORDER BY ngay_tao ASC, id ASC
      `,
      [orderId],
    ),
    db.query<OrderManagerActivatedCard>(
      `
        SELECT
          tt.id,
          tt.ten_mau_the_luu,
          tt.trang_thai,
          tt.ngay_kich_hoat,
          tt.anh_minh_chung_kich_hoat,
          tk.ho_ten AS ten_nguoi_kich_hoat
        FROM the_thanh_vien tt
        LEFT JOIN tai_khoan tk ON tk.id = tt.nguoi_kich_hoat_id
        WHERE tt.id = $1
        LIMIT 1
      `,
      [order.the_thanh_vien_id],
    ),
  ]);

  return {
    ...order,
    items: itemsResult.rows,
    activated_card: cardResult.rows[0] ?? null,
  };
}
