import "server-only";

import { db } from "@/lib/db";
import { getCurrentStaff } from "./auth";

export type DeliveryOrderSearchInput = {
  tuKhoa?: string;
  trangThai?: string;
  trang?: number;
  moiTrang?: number;
};

export type DeliveryOrderListItem = {
  id: string;
  ma_don_giao: string;
  the_thanh_vien_id: string;
  thanh_vien_id: string;
  ma_the: string;
  ten_mau_the_luu: string | null;
  ho_ten_thanh_vien: string;
  so_dien_thoai_thanh_vien: string | null;
  ten_nguoi_nhan: string;
  so_dien_thoai_nhan: string;
  tinh_thanh: string | null;
  phuong_xa: string | null;
  dia_chi_cu_the: string;
  chi_tiet_dia_chi: string | null;
  trang_thai: string;
  don_vi_van_chuyen: string | null;
  ma_van_don: string | null;
  ngay_tao: Date;
  ngay_xac_nhan: Date | null;
  ngay_gui_hang: Date | null;
  ngay_giao_thanh_cong: Date | null;
  ngay_huy: Date | null;
};

export type DeliveryOrderDetail = DeliveryOrderListItem & {
  dia_chi_id: string | null;
  ghi_chu_giao_hang: string | null;
  ghi_chu_noi_bo: string | null;
  ly_do_huy: string | null;
  ngay_cap_nhat: Date;
  san_pham: Array<{
    id: string;
    quyen_loi_the_thanh_vien_id: string;
    san_pham_id: string | null;
    ma_san_pham_luu: string | null;
    ten_san_pham_luu: string;
    anh_san_pham_luu: string | null;
    so_luong: number;
  }>;
};

function normalizePagination(input: DeliveryOrderSearchInput) {
  const trang = Math.max(1, Math.floor(Number(input.trang) || 1));
  const moiTrang = Math.min(
    100,
    Math.max(1, Math.floor(Number(input.moiTrang) || 20)),
  );

  return {
    trang,
    moiTrang,
    offset: (trang - 1) * moiTrang,
  };
}

function validateUuid(id: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    id,
  );
}

/**
 * Tra cứu danh sách đơn giao hàng.
 */
export async function searchDeliveryOrders(
  input: DeliveryOrderSearchInput = {},
) {
  const staff = await getCurrentStaff();

  if (!staff) {
    throw new Error("Bạn không có quyền thực hiện thao tác này.");
  }

  const { trang, moiTrang, offset } = normalizePagination(input);
  const tuKhoa = String(input.tuKhoa ?? "").trim();
  const trangThai = String(input.trangThai ?? "").trim();

  const conditions: string[] = [];
  const params: unknown[] = [];

  if (tuKhoa) {
    params.push(`%${tuKhoa}%`);
    const keywordIndex = params.length;

    conditions.push(`(
      dg.ma_don_giao ILIKE $${keywordIndex}
      OR dg.ten_nguoi_nhan ILIKE $${keywordIndex}
      OR dg.so_dien_thoai_nhan ILIKE $${keywordIndex}
      OR dg.ma_van_don ILIKE $${keywordIndex}
      OR tk.ho_ten ILIKE $${keywordIndex}
      OR tk.so_dien_thoai ILIKE $${keywordIndex}
      OR tv.ma_the ILIKE $${keywordIndex}
    )`);
  }

  if (trangThai) {
    params.push(trangThai);
    conditions.push(`dg.trang_thai = $${params.length}`);
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const countResult = await db.query(
    `
      SELECT COUNT(*)::int AS tong
      FROM public.don_giao_hang dg
      INNER JOIN public.thanh_vien tv
        ON tv.id = dg.thanh_vien_id
      INNER JOIN public.tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      INNER JOIN public.the_thanh_vien ttv
        ON ttv.id = dg.the_thanh_vien_id
      ${whereClause}
    `,
    params,
  );

  const listParams = [...params, moiTrang, offset];

  const result = await db.query(
    `
      SELECT
        dg.id,
        dg.ma_don_giao,
        dg.the_thanh_vien_id,
        dg.thanh_vien_id,
        ttv.ma_the,
        ttv.ten_mau_the_luu,
        tk.ho_ten AS ho_ten_thanh_vien,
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
        dg.ngay_xac_nhan,
        dg.ngay_gui_hang,
        dg.ngay_giao_thanh_cong,
        dg.ngay_huy
      FROM public.don_giao_hang dg
      INNER JOIN public.thanh_vien tv
        ON tv.id = dg.thanh_vien_id
      INNER JOIN public.tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      INNER JOIN public.the_thanh_vien ttv
        ON ttv.id = dg.the_thanh_vien_id
      ${whereClause}
      ORDER BY dg.ngay_tao DESC
      LIMIT $${params.length + 1}
      OFFSET $${params.length + 2}
    `,
    listParams,
  );

  const total = Number(countResult.rows[0]?.tong ?? 0);

  return {
    duLieu: result.rows as DeliveryOrderListItem[],
    phanTrang: {
      trang,
      moiTrang,
      tong: total,
      tongTrang: Math.ceil(total / moiTrang),
    },
  };
}

/**
 * Xem chi tiết một đơn giao hàng và các sản phẩm trong đơn.
 */
export async function getDeliveryOrderDetail(
  orderId: string,
): Promise<DeliveryOrderDetail | null> {
  const staff = await getCurrentStaff();

  if (!staff) {
    throw new Error("Bạn không có quyền thực hiện thao tác này.");
  }

  const id = String(orderId ?? "").trim();

  if (!validateUuid(id)) {
    throw new Error("Mã đơn giao hàng không hợp lệ.");
  }

  const orderResult = await db.query(
    `
      SELECT
        dg.id,
        dg.ma_don_giao,
        dg.the_thanh_vien_id,
        dg.thanh_vien_id,
        dg.dia_chi_id,
        ttv.ma_the,
        ttv.ten_mau_the_luu,
        tk.ho_ten AS ho_ten_thanh_vien,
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
        dg.ly_do_huy
      FROM public.don_giao_hang dg
      INNER JOIN public.thanh_vien tv
        ON tv.id = dg.thanh_vien_id
      INNER JOIN public.tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      INNER JOIN public.the_thanh_vien ttv
        ON ttv.id = dg.the_thanh_vien_id
      WHERE dg.id = $1
      LIMIT 1
    `,
    [id],
  );

  if (orderResult.rows.length === 0) {
    return null;
  }

  const itemResult = await db.query(
    `
      SELECT
        id,
        quyen_loi_the_thanh_vien_id,
        san_pham_id,
        ma_san_pham_luu,
        ten_san_pham_luu,
        anh_san_pham_luu,
        so_luong
      FROM public.chi_tiet_don_giao_hang
      WHERE don_giao_hang_id = $1
      ORDER BY ngay_tao ASC
    `,
    [id],
  );

  return {
    ...orderResult.rows[0],
    san_pham: itemResult.rows,
  } as DeliveryOrderDetail;
}
