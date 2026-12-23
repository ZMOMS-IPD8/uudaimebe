import "server-only";

import { db } from "@/lib/db";
import { getCurrentStaff } from "./auth";

export type DeliveryOrderSearchInput = {
  tuKhoa?: string;
  trangThai?: string;
  tuNgay?: string;
  denNgay?: string;
  sapXepTheo?: string;
  thuTuSapXep?: string;
  trang?: number;
  moiTrang?: number;
};

export type DeliveryOrderListItem = {
  id: string;
  ma_don_giao: string;
  thanh_vien_id: string;
  ho_ten_thanh_vien: string | null;
  so_dien_thoai_thanh_vien: string | null;
  ten_nguoi_nhan: string;
  so_dien_thoai_nhan: string;
  trang_thai: string;
  ngay_tao: Date;
};

const DELIVERY_STATUSES = [
  "cho_xu_ly",
  "da_xac_nhan",
  "dang_giao",
  "giao_thanh_cong",
  "da_huy",
  "tu_choi",
] as const;

const SORT_COLUMNS: Record<string, string> = {
  ngay_tao: "dg.ngay_tao",
  ma_don_giao: "dg.ma_don_giao",
  ho_ten_thanh_vien: "tk.ho_ten",
  ten_nguoi_nhan: "dg.ten_nguoi_nhan",
  trang_thai: "dg.trang_thai",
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

function isValidDate(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function normalizeSort(input: DeliveryOrderSearchInput) {
  const sapXepTheo = String(input.sapXepTheo ?? "ngay_tao").trim();

  const thuTuSapXep = String(input.thuTuSapXep ?? "desc")
    .trim()
    .toLowerCase();

  if (!Object.prototype.hasOwnProperty.call(SORT_COLUMNS, sapXepTheo)) {
    throw new Error("Trường sắp xếp không hợp lệ.");
  }

  if (!["asc", "desc"].includes(thuTuSapXep)) {
    throw new Error("Thứ tự sắp xếp không hợp lệ.");
  }

  return {
    column: SORT_COLUMNS[sapXepTheo],
    direction: thuTuSapXep.toUpperCase(),
  };
}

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
  const tuNgay = String(input.tuNgay ?? "").trim();
  const denNgay = String(input.denNgay ?? "").trim();

  const sort = normalizeSort(input);

  const conditions: string[] = ["tv.nhan_vien_phu_trach_id = $1"];

  const params: unknown[] = [staff.id];

  if (tuKhoa) {
    params.push(`%${tuKhoa}%`);

    const keywordIndex = params.length;

    conditions.push(`(
      dg.ma_don_giao ILIKE $${keywordIndex}
      OR COALESCE(tk.ho_ten, '') ILIKE $${keywordIndex}
      OR COALESCE(tk.so_dien_thoai, '') ILIKE $${keywordIndex}
      OR dg.ten_nguoi_nhan ILIKE $${keywordIndex}
      OR dg.so_dien_thoai_nhan ILIKE $${keywordIndex}
      OR COALESCE(dg.ma_van_don, '') ILIKE $${keywordIndex}
    )`);
  }

  if (trangThai) {
    if (
      !DELIVERY_STATUSES.includes(
        trangThai as (typeof DELIVERY_STATUSES)[number],
      )
    ) {
      throw new Error("Trạng thái đơn giao hàng không hợp lệ.");
    }

    params.push(trangThai);

    conditions.push(`dg.trang_thai = $${params.length}`);
  }

  if (tuNgay) {
    if (!isValidDate(tuNgay)) {
      throw new Error("Ngày bắt đầu không hợp lệ.");
    }

    params.push(tuNgay);

    conditions.push(`dg.ngay_tao >= $${params.length}::date`);
  }

  if (denNgay) {
    if (!isValidDate(denNgay)) {
      throw new Error("Ngày kết thúc không hợp lệ.");
    }

    params.push(denNgay);

    conditions.push(
      `dg.ngay_tao < ($${params.length}::date + INTERVAL '1 day')`,
    );
  }

  if (tuNgay && denNgay && tuNgay > denNgay) {
    throw new Error("Ngày bắt đầu không được lớn hơn ngày kết thúc.");
  }

  const whereClause = `WHERE ${conditions.join(" AND ")}`;

  const countResult = await db.query(
    `
      SELECT COUNT(*)::int AS tong
      FROM public.don_giao_hang dg
      INNER JOIN public.thanh_vien tv
        ON tv.id = dg.thanh_vien_id
      LEFT JOIN public.tai_khoan tk
        ON tk.id = tv.tai_khoan_id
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
        dg.thanh_vien_id,
        tk.ho_ten AS ho_ten_thanh_vien,
        tk.so_dien_thoai AS so_dien_thoai_thanh_vien,
        dg.ten_nguoi_nhan,
        dg.so_dien_thoai_nhan,
        dg.trang_thai,
        dg.ngay_tao
      FROM public.don_giao_hang dg
      INNER JOIN public.thanh_vien tv
        ON tv.id = dg.thanh_vien_id
      LEFT JOIN public.tai_khoan tk
        ON tk.id = tv.tai_khoan_id
      ${whereClause}
      ORDER BY
        ${sort.column} ${sort.direction} NULLS LAST,
        dg.ngay_tao DESC,
        dg.id DESC
      LIMIT $${params.length + 1}
      OFFSET $${params.length + 2}
    `,
    listParams,
  );

  const tong = Number(countResult.rows[0]?.tong ?? 0);

  return {
    duLieu: result.rows as DeliveryOrderListItem[],
    phanTrang: {
      trang,
      moiTrang,
      tong,
      tongTrang: Math.ceil(tong / moiTrang),
    },
  };
}
