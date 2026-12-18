import "server-only";

import { db } from "@/lib/db";
import { getCurrentStaff } from "./auth";

export type MemberSearchInput = {
  tuKhoa?: string;
  trangThai?: boolean;
  trang?: number;
  moiTrang?: number;
};

export type MemberListItem = {
  id: string;
  tai_khoan_id: string;
  ho_ten: string;
  email: string | null;
  so_dien_thoai: string | null;
  loai_thanh_vien: string | null;
  tinh_thanh_dang_song: string | null;
  trang_thai: boolean;
  ngay_tao: Date | string;
  so_luong_the: number;
};

export type MemberBenefit = {
  id: string;
  san_pham_id: string | null;
  ten_san_pham_luu: string;
  ma_san_pham_luu: string | null;
  anh_san_pham_luu: string | null;
  so_luong: number;
  so_luong_da_dat: number;
  so_luong_da_giao: number;
  trang_thai: boolean;
};

export type MemberDetail = {
  id: string;
  tai_khoan_id: string;
  ho_ten: string;
  email: string | null;
  so_dien_thoai: string | null;
  loai_thanh_vien: string | null;
  ngay_du_sinh: string | null;
  ngay_sinh_cua_be: string | null;
  tinh_thanh_dang_song: string | null;
  ghi_chu: string | null;
  trang_thai: boolean;
  ngay_tao: Date | string;
  ngay_cap_nhat: Date | string;
  dia_chi: Array<{
    id: string;
    ten_nguoi_nhan: string;
    so_dien_thoai_nhan: string;
    tinh_thanh: string | null;
    phuong_xa: string | null;
    dia_chi_cu_the: string;
    chi_tiet_dia_chi: string | null;
    mac_dinh: boolean;
    trang_thai: boolean;
  }>;
  the_thanh_vien: Array<{
    id: string;
    mau_the_id: string;
    ten_mau_the_luu: string | null;
    ngay_kich_hoat: Date | string | null;
    trang_thai: string;
    anh_minh_chung_kich_hoat: string | null;
    ghi_chu: string | null;
    ly_do_huy: string | null;
    ten_the: string;
    ma_mau_the: string;
    quyen_loi: MemberBenefit[];
  }>;
};

function normalizePagination(input: MemberSearchInput) {
  const requestedPage = Math.max(1, Math.floor(Number(input.trang) || 1));

  const moiTrang = Math.min(
    100,
    Math.max(1, Math.floor(Number(input.moiTrang) || 20)),
  );

  const maxPage = Math.floor(Number.MAX_SAFE_INTEGER / moiTrang);
  const trang = Math.min(requestedPage, maxPage);

  return {
    trang,
    moiTrang,
    offset: (trang - 1) * moiTrang,
  };
}

function isValidUUID(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function searchMembers(input: MemberSearchInput = {}) {
  const staff = await getCurrentStaff();

  if (!staff) {
    throw new Error("Bạn không có quyền thực hiện thao tác này.");
  }

  const { trang, moiTrang, offset } = normalizePagination(input);
  const tuKhoa = String(input.tuKhoa ?? "").trim();

  const conditions: string[] = [
    "tv.nhan_vien_phu_trach_id = $1",
    `EXISTS (
      SELECT 1
      FROM public.the_thanh_vien ttv_member
      WHERE ttv_member.thanh_vien_id = tv.id
        AND ttv_member.trang_thai = 'da_kich_hoat'
    )`,
  ];

  const params: unknown[] = [staff.id];

  if (tuKhoa) {
    params.push(`%${tuKhoa}%`);
    const keywordIndex = params.length;

    conditions.push(`(
      tk.ho_ten ILIKE $${keywordIndex}
      OR tk.so_dien_thoai ILIKE $${keywordIndex}
      OR tk.email ILIKE $${keywordIndex}
    )`);
  }

  if (typeof input.trangThai === "boolean") {
    params.push(input.trangThai);
    conditions.push(`tv.trang_thai = $${params.length}`);
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;

  const countResult = await db.query(
    `
      SELECT COUNT(*)::int AS tong
      FROM public.thanh_vien tv
      INNER JOIN public.tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      ${whereClause}
    `,
    params,
  );

  const total = Number(countResult.rows[0]?.tong ?? 0);
  const listParams = [...params, moiTrang, offset];

  const result = await db.query(
    `
      SELECT
        tv.id,
        tv.tai_khoan_id,
        tk.ho_ten,
        tk.email,
        tk.so_dien_thoai,
        tv.loai_thanh_vien,
        tv.tinh_thanh_dang_song,
        tv.trang_thai,
        tv.ngay_tao,
        COUNT(DISTINCT ttv.id)::int AS so_luong_the
      FROM public.thanh_vien tv
      INNER JOIN public.tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      LEFT JOIN public.the_thanh_vien ttv
        ON ttv.thanh_vien_id = tv.id
        AND ttv.trang_thai = 'da_kich_hoat'
      ${whereClause}
      GROUP BY
        tv.id,
        tv.tai_khoan_id,
        tk.ho_ten,
        tk.email,
        tk.so_dien_thoai,
        tv.loai_thanh_vien,
        tv.tinh_thanh_dang_song,
        tv.trang_thai,
        tv.ngay_tao
      ORDER BY tv.ngay_tao DESC
      LIMIT $${params.length + 1}
      OFFSET $${params.length + 2}
    `,
    listParams,
  );

  return {
    duLieu: result.rows as MemberListItem[],
    phanTrang: {
      trang,
      moiTrang,
      tong: total,
      tongTrang: Math.ceil(total / moiTrang),
    },
  };
}

export async function getMemberDetail(
  memberId: string,
): Promise<MemberDetail | null> {
  const staff = await getCurrentStaff();

  if (!staff) {
    throw new Error("Bạn không có quyền thực hiện thao tác này.");
  }

  const id = String(memberId ?? "").trim();

  if (!isValidUUID(id)) {
    throw new Error("Mã thành viên không hợp lệ.");
  }

  const memberResult = await db.query(
    `
      SELECT
        tv.id,
        tv.tai_khoan_id,
        tk.ho_ten,
        tk.email,
        tk.so_dien_thoai,
        tv.loai_thanh_vien,
        tv.ngay_du_sinh,
        tv.ngay_sinh_cua_be,
        tv.tinh_thanh_dang_song,
        tv.ghi_chu,
        tv.trang_thai,
        tv.ngay_tao,
        tv.ngay_cap_nhat
      FROM public.thanh_vien tv
      INNER JOIN public.tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      WHERE tv.id = $1
        AND tv.nhan_vien_phu_trach_id = $2
      LIMIT 1
    `,
    [id, staff.id],
  );

  if (memberResult.rows.length === 0) {
    return null;
  }

  const [addressResult, cardResult] = await Promise.all([
    db.query(
      `
        SELECT
          id,
          ten_nguoi_nhan,
          so_dien_thoai_nhan,
          tinh_thanh,
          phuong_xa,
          dia_chi_cu_the,
          chi_tiet_dia_chi,
          mac_dinh,
          trang_thai
        FROM public.dia_chi_thanh_vien
        WHERE thanh_vien_id = $1
        ORDER BY mac_dinh DESC, ngay_tao DESC
      `,
      [id],
    ),
    db.query(
      `
        SELECT
          ttv.id,
          ttv.mau_the_id,
          ttv.ten_mau_the_luu,
          ttv.ngay_kich_hoat,
          ttv.trang_thai,
          ttv.anh_minh_chung_kich_hoat,
          ttv.ghi_chu,
          ttv.ly_do_huy,
          mt.ten_the,
          mt.ma_the AS ma_mau_the
        FROM public.the_thanh_vien ttv
        INNER JOIN public.mau_the_thanh_vien mt
          ON mt.id = ttv.mau_the_id
        WHERE ttv.thanh_vien_id = $1
        ORDER BY ttv.ngay_tao DESC
      `,
      [id],
    ),
  ]);

  const cards = cardResult.rows as Omit<
    MemberDetail["the_thanh_vien"][number],
    "quyen_loi"
  >[];

  let benefitsByCard = new Map<string, MemberBenefit[]>();

  if (cards.length > 0) {
    const cardIds = cards.map((card) => card.id);

    const entitlementResult = await db.query(
      `
        SELECT
          id,
          the_thanh_vien_id,
          san_pham_id,
          ten_san_pham_luu,
          ma_san_pham_luu,
          anh_san_pham_luu,
          so_luong,
          so_luong_da_dat,
          so_luong_da_giao,
          trang_thai
        FROM public.quyen_loi_the_thanh_vien
        WHERE the_thanh_vien_id = ANY($1::uuid[])
        ORDER BY ngay_tao ASC
      `,
      [cardIds],
    );

    benefitsByCard = new Map<string, MemberBenefit[]>();

    for (const benefit of entitlementResult.rows) {
      const current = benefitsByCard.get(benefit.the_thanh_vien_id) ?? [];

      current.push({
        id: benefit.id,
        san_pham_id: benefit.san_pham_id,
        ten_san_pham_luu: benefit.ten_san_pham_luu,
        ma_san_pham_luu: benefit.ma_san_pham_luu,
        anh_san_pham_luu: benefit.anh_san_pham_luu,
        so_luong: benefit.so_luong,
        so_luong_da_dat: benefit.so_luong_da_dat,
        so_luong_da_giao: benefit.so_luong_da_giao,
        trang_thai: benefit.trang_thai,
      });

      benefitsByCard.set(benefit.the_thanh_vien_id, current);
    }
  }

  const theThanhVien = cards.map((card) => ({
    ...card,
    quyen_loi: benefitsByCard.get(card.id) ?? [],
  }));

  return {
    ...memberResult.rows[0],
    dia_chi: addressResult.rows,
    the_thanh_vien: theThanhVien,
  } as MemberDetail;
}
