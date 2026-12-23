import "server-only";

import { db } from "@/lib/db";
import { getCurrentStaff } from "./auth";

export type StaffOverviewSummary = {
  tong_thanh_vien: number;
  tong_the_da_kich_hoat: number;
  tong_don_giao_hang: number;
  don_cho_xu_ly: number;
  don_da_xac_nhan: number;
  don_dang_giao: number;
  don_giao_thanh_cong: number;
  don_da_huy: number;
  don_tu_choi: number;
};

export type StaffRecentMember = {
  id: string;
  ho_ten: string | null;
  so_dien_thoai: string | null;
  email: string | null;
  ngay_tao: Date;
  so_luong_the: number;
};

export type StaffRecentDeliveryOrder = {
  id: string;
  ma_don_giao: string;
  thanh_vien_id: string;
  ho_ten_thanh_vien: string | null;
  so_dien_thoai_thanh_vien: string | null;
  trang_thai: string;
  ma_van_don: string | null;
  don_vi_van_chuyen: string | null;
  ngay_tao: Date;
};

export type StaffOverview = {
  tong_quan: StaffOverviewSummary;
  thanh_vien_moi: StaffRecentMember[];
  don_gan_day: StaffRecentDeliveryOrder[];
};

const EMPTY_SUMMARY: StaffOverviewSummary = {
  tong_thanh_vien: 0,
  tong_the_da_kich_hoat: 0,
  tong_don_giao_hang: 0,
  don_cho_xu_ly: 0,
  don_da_xac_nhan: 0,
  don_dang_giao: 0,
  don_giao_thanh_cong: 0,
  don_da_huy: 0,
  don_tu_choi: 0,
};

export async function getStaffOverview(): Promise<StaffOverview> {
  const staff = await getCurrentStaff();

  if (!staff) {
    throw new Error("Không tìm thấy thông tin nhân viên.");
  }

  const [summaryResult, membersResult, ordersResult] = await Promise.all([
    db.query<StaffOverviewSummary>(
      `
        SELECT
          COUNT(DISTINCT tv.id)::int AS tong_thanh_vien,

          COUNT(DISTINCT ttv.id) FILTER (
            WHERE ttv.trang_thai = 'da_kich_hoat'
          )::int AS tong_the_da_kich_hoat,

          COUNT(DISTINCT dg.id)::int AS tong_don_giao_hang,

          COUNT(DISTINCT dg.id) FILTER (
            WHERE dg.trang_thai = 'cho_xu_ly'
          )::int AS don_cho_xu_ly,

          COUNT(DISTINCT dg.id) FILTER (
            WHERE dg.trang_thai = 'da_xac_nhan'
          )::int AS don_da_xac_nhan,

          COUNT(DISTINCT dg.id) FILTER (
            WHERE dg.trang_thai = 'dang_giao'
          )::int AS don_dang_giao,

          COUNT(DISTINCT dg.id) FILTER (
            WHERE dg.trang_thai = 'giao_thanh_cong'
          )::int AS don_giao_thanh_cong,

          COUNT(DISTINCT dg.id) FILTER (
            WHERE dg.trang_thai = 'da_huy'
          )::int AS don_da_huy,

          COUNT(DISTINCT dg.id) FILTER (
            WHERE dg.trang_thai = 'tu_choi'
          )::int AS don_tu_choi

        FROM thanh_vien tv

        LEFT JOIN the_thanh_vien ttv
          ON ttv.thanh_vien_id = tv.id
          AND ttv.trang_thai = 'da_kich_hoat'

        LEFT JOIN don_giao_hang dg
          ON dg.thanh_vien_id = tv.id

        WHERE tv.nhan_vien_phu_trach_id = $1
          AND EXISTS (
            SELECT 1
            FROM the_thanh_vien ttv_member
            WHERE ttv_member.thanh_vien_id = tv.id
              AND ttv_member.trang_thai = 'da_kich_hoat'
          )
      `,
      [staff.id],
    ),

    db.query<StaffRecentMember>(
      `
        SELECT
          tv.id,
          tk.ho_ten,
          tk.so_dien_thoai,
          tk.email,
          tv.ngay_tao,
          COUNT(DISTINCT ttv.id)::int AS so_luong_the

        FROM thanh_vien tv

        INNER JOIN tai_khoan tk
          ON tk.id = tv.tai_khoan_id

        INNER JOIN the_thanh_vien ttv
          ON ttv.thanh_vien_id = tv.id
          AND ttv.trang_thai = 'da_kich_hoat'

        WHERE tv.nhan_vien_phu_trach_id = $1

        GROUP BY
          tv.id,
          tk.ho_ten,
          tk.so_dien_thoai,
          tk.email,
          tv.ngay_tao

        ORDER BY
          tv.ngay_tao DESC,
          tv.id DESC

        LIMIT 5
      `,
      [staff.id],
    ),

    db.query<StaffRecentDeliveryOrder>(
      `
        SELECT
          dg.id,
          dg.ma_don_giao,
          dg.thanh_vien_id,
          tk.ho_ten AS ho_ten_thanh_vien,
          tk.so_dien_thoai AS so_dien_thoai_thanh_vien,
          dg.trang_thai,
          dg.ma_van_don,
          dg.don_vi_van_chuyen,
          dg.ngay_tao

        FROM don_giao_hang dg

        INNER JOIN thanh_vien tv
          ON tv.id = dg.thanh_vien_id

        INNER JOIN tai_khoan tk
          ON tk.id = tv.tai_khoan_id

        WHERE tv.nhan_vien_phu_trach_id = $1
          AND EXISTS (
            SELECT 1
            FROM the_thanh_vien ttv
            WHERE ttv.thanh_vien_id = tv.id
              AND ttv.trang_thai = 'da_kich_hoat'
          )

        ORDER BY
          dg.ngay_tao DESC,
          dg.id DESC

        LIMIT 5
      `,
      [staff.id],
    ),
  ]);

  return {
    tong_quan: summaryResult.rows[0] ?? EMPTY_SUMMARY,
    thanh_vien_moi: membersResult.rows,
    don_gan_day: ordersResult.rows,
  };
}
