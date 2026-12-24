import "server-only";

import { ensureAdmin, queryRows, queryOne } from "../shared";

import type {
  AdminOverviewStats,
  AdminRecentMember,
  AdminRecentOrder,
} from "./types";

export async function getAdminOverviewStats(): Promise<AdminOverviewStats> {
  await ensureAdmin();

  const row = await queryOne<AdminOverviewStats>(
    `
      SELECT
        (SELECT COUNT(*)::int FROM thanh_vien WHERE trang_thai = true) AS tong_thanh_vien,
        (SELECT COUNT(*)::int FROM thanh_vien WHERE trang_thai = true AND loai_thanh_vien = 'me_bau') AS tong_me_bau,
        (SELECT COUNT(*)::int FROM thanh_vien WHERE trang_thai = true AND loai_thanh_vien = 'me_bim') AS tong_me_bim,
        (SELECT COUNT(*)::int FROM the_thanh_vien) AS tong_the_thanh_vien,
        (SELECT COUNT(*)::int FROM the_thanh_vien WHERE trang_thai = 'da_kich_hoat') AS the_da_kich_hoat,
        (SELECT COUNT(*)::int FROM the_thanh_vien WHERE trang_thai = 'chua_kich_hoat') AS the_chua_kich_hoat,
        (SELECT COUNT(*)::int FROM don_giao_hang) AS tong_don_giao,
        (SELECT COUNT(*)::int FROM don_giao_hang WHERE trang_thai = 'cho_xu_ly') AS don_cho_xu_ly,
        (SELECT COUNT(*)::int FROM don_giao_hang WHERE trang_thai = 'dang_giao') AS don_dang_giao,
        (SELECT COUNT(*)::int FROM don_giao_hang WHERE trang_thai = 'giao_thanh_cong') AS don_giao_thanh_cong,
        (SELECT COUNT(*)::int FROM san_pham) AS tong_san_pham,
        (SELECT COUNT(*)::int FROM tai_khoan WHERE vai_tro = 'nhan_vien' AND trang_thai = true) AS tong_nhan_vien
    `,
  );

  return (
    row ?? {
      tong_thanh_vien: 0,
      tong_me_bau: 0,
      tong_me_bim: 0,
      tong_the_thanh_vien: 0,
      the_da_kich_hoat: 0,
      the_chua_kich_hoat: 0,
      tong_don_giao: 0,
      don_cho_xu_ly: 0,
      don_dang_giao: 0,
      don_giao_thanh_cong: 0,
      tong_san_pham: 0,
      tong_nhan_vien: 0,
    }
  );
}

export async function getAdminRecentMembers(limit = 5) {
  await ensureAdmin();

  return queryRows<AdminRecentMember>(
    `
      SELECT
        tv.id,
        tk.ho_ten,
        tk.so_dien_thoai,
        tv.loai_thanh_vien,
        tv.ngay_tao
      FROM thanh_vien tv
      INNER JOIN tai_khoan tk ON tk.id = tv.tai_khoan_id
      ORDER BY tv.ngay_tao DESC
      LIMIT $1
    `,
    [Math.min(20, Math.max(1, limit))],
  );
}

export async function getAdminRecentOrders(limit = 5) {
  await ensureAdmin();

  return queryRows<AdminRecentOrder>(
    `
      SELECT
        id,
        ma_don_giao,
        ten_nguoi_nhan,
        so_dien_thoai_nhan,
        trang_thai,
        ngay_tao
      FROM don_giao_hang
      ORDER BY ngay_tao DESC
      LIMIT $1
    `,
    [Math.min(20, Math.max(1, limit))],
  );
}
