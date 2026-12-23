import "server-only";

import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";

import { db } from "@/lib/db";
import { getCurrentMember } from "@/server/thanh-vien/auth";

export type CreateMemberDeliveryOrderInput = {
  theThanhVienId: string;
  quyenLoiIds: string[];
  tinhThanh?: string | null;
  phuongXa?: string | null;
  diaChiCuThe: string;
  chiTietDiaChi?: string | null;
  ghiChuGiaoHang?: string | null;
};

export type AvailableDeliveryProduct = {
  id: string;
  san_pham_id: string | null;
  ten_san_pham: string;
  anh_san_pham: string | null;
  so_luong: number;
  so_luong_da_dat: number;
  so_luong_da_giao: number;
  so_luong_con_lai: number;
  don_vi_tinh: string | null;
  thuong_hieu: string | null;
};

export type MemberDeliveryOrderResult = {
  id: string;
  ma_don_giao: string;
  the_thanh_vien_id: string;
  thanh_vien_id: string;
  trang_thai: string;
  tong_so_san_pham: number;
  ngay_tao: Date;
};

export type MemberDeliveryOrderItem = {
  id: string;
  ma_don_giao: string;
  the_thanh_vien_id: string;
  trang_thai: string;
  tong_so_san_pham: number;
  tong_so_luong: number;
  ten_nguoi_nhan: string;
  so_dien_thoai_nhan: string;
  tinh_thanh: string | null;
  phuong_xa: string | null;
  dia_chi_cu_the: string;
  chi_tiet_dia_chi: string | null;
  don_vi_van_chuyen: string | null;
  ma_van_don: string | null;
  ngay_tao: Date;
  ngay_cap_nhat: Date;
  ngay_xac_nhan: Date | null;
  ngay_gui_hang: Date | null;
  ngay_giao_thanh_cong: Date | null;
  ngay_huy: Date | null;
  ngay_tu_choi: Date | null;
};

export type MemberDeliveryOrderDetail = MemberDeliveryOrderItem & {
  ghi_chu_giao_hang: string | null;
  ly_do_huy: string | null;
  ly_do_tu_choi: string | null;
  items: {
    id: string;
    quyen_loi_the_thanh_vien_id: string;
    san_pham_id: string | null;
    ten_san_pham: string;
    anh_san_pham: string | null;
    so_luong: number;
  }[];
};

export class MemberDeliveryOrderError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status = 400) {
    super(message);
    this.name = "MemberDeliveryOrderError";
    this.code = code;
    this.status = status;
  }
}

type BenefitRow = {
  id: string;
  san_pham_id: string | null;
  ten_san_pham: string;
  anh_san_pham: string | null;
  so_luong: number | string;
  so_luong_da_dat: number | string;
  so_luong_da_giao: number | string;
  don_vi_tinh: string | null;
  thuong_hieu: string | null;
};

type ExistingOrderRow = {
  id: string;
  ma_don_giao: string;
  trang_thai: string;
};

function toNumber(value: number | string | null | undefined): number {
  const number = Number(value ?? 0);
  return Number.isFinite(number) ? number : 0;
}

function normalizeText(value: string | null | undefined): string {
  return String(value ?? "").trim();
}

function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function normalizePhone(value: string): string {
  return value.replace(/\s+/g, "").trim();
}

function generateOrderCode(): string {
  return `DH-${Date.now()}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

function mapAvailableProduct(row: BenefitRow): AvailableDeliveryProduct {
  const soLuong = toNumber(row.so_luong);
  const soLuongDaDat = toNumber(row.so_luong_da_dat);
  const soLuongDaGiao = toNumber(row.so_luong_da_giao);

  return {
    id: row.id,
    san_pham_id: row.san_pham_id,
    ten_san_pham: row.ten_san_pham,
    anh_san_pham: row.anh_san_pham,
    so_luong: soLuong,
    so_luong_da_dat: soLuongDaDat,
    so_luong_da_giao: soLuongDaGiao,
    so_luong_con_lai: Math.max(soLuong - soLuongDaDat - soLuongDaGiao, 0),
    don_vi_tinh: row.don_vi_tinh,
    thuong_hieu: row.thuong_hieu,
  };
}

async function getExistingCardOrder(
  cardId: string,
  client?: PoolClient,
): Promise<ExistingOrderRow | null> {
  const queryable = client ?? db;

  const result = await queryable.query(
    `
      SELECT
        id,
        ma_don_giao,
        trang_thai
      FROM public.don_giao_hang
      WHERE the_thanh_vien_id = $1
        AND trang_thai NOT IN ('da_huy', 'tu_choi')
      ORDER BY ngay_tao DESC, id DESC
      LIMIT 1
    `,
    [cardId],
  );

  return (result.rows[0] as ExistingOrderRow | undefined) ?? null;
}

function throwExistingOrderError(order: ExistingOrderRow): never {
  throw new MemberDeliveryOrderError(
    "ORDER_ALREADY_EXISTS",
    `Thẻ này đã có đơn hàng ${order.ma_don_giao}. Bạn không thể tạo thêm đơn mới.`,
    409,
  );
}

export async function getAvailableDeliveryProducts(
  cardId: string,
): Promise<AvailableDeliveryProduct[]> {
  if (!isValidUuid(cardId)) {
    throw new MemberDeliveryOrderError(
      "INVALID_CARD_ID",
      "Mã thẻ thành viên không hợp lệ.",
    );
  }

  const member = await getCurrentMember();

  if (!member?.thanh_vien) {
    throw new MemberDeliveryOrderError(
      "MEMBER_NOT_FOUND",
      "Không tìm thấy thông tin thành viên.",
      401,
    );
  }

  const cardResult = await db.query(
    `
      SELECT id
      FROM public.the_thanh_vien
      WHERE id = $1
        AND thanh_vien_id = $2
        AND trang_thai = 'da_kich_hoat'
      LIMIT 1
    `,
    [cardId, member.thanh_vien.id],
  );

  if (cardResult.rows.length === 0) {
    throw new MemberDeliveryOrderError(
      "CARD_NOT_FOUND",
      "Không tìm thấy thẻ đã kích hoạt thuộc tài khoản của bạn.",
      404,
    );
  }

  const existingOrder = await getExistingCardOrder(cardId);

  if (existingOrder) {
    throwExistingOrderError(existingOrder);
  }

  const result = await db.query(
    `
      SELECT
        ql.id,
        ql.san_pham_id,
        ql.ten_san_pham_luu AS ten_san_pham,
        COALESCE(
          NULLIF(ql.anh_san_pham_luu, ''),
          NULLIF(sp.anh_san_pham, '')
        ) AS anh_san_pham,
        ql.so_luong,
        ql.so_luong_da_dat,
        ql.so_luong_da_giao,
        sp.don_vi_tinh,
        sp.thuong_hieu
      FROM public.quyen_loi_the_thanh_vien ql
      LEFT JOIN public.san_pham sp
        ON sp.id = ql.san_pham_id
      WHERE ql.the_thanh_vien_id = $1
        AND ql.trang_thai = TRUE
        AND (
          ql.so_luong - ql.so_luong_da_dat - ql.so_luong_da_giao
        ) > 0
      ORDER BY ql.ngay_tao ASC, ql.id ASC
    `,
    [cardId],
  );

  return (result.rows as BenefitRow[]).map(mapAvailableProduct);
}

export async function getMemberDeliveryOrders(): Promise<
  MemberDeliveryOrderItem[]
> {
  const member = await getCurrentMember();

  if (!member?.thanh_vien) {
    throw new MemberDeliveryOrderError(
      "MEMBER_NOT_FOUND",
      "Không tìm thấy thông tin thành viên.",
      401,
    );
  }

  const result = await db.query(
    `
      SELECT
        dh.id,
        dh.ma_don_giao,
        dh.the_thanh_vien_id,
        dh.trang_thai,
        dh.ten_nguoi_nhan,
        dh.so_dien_thoai_nhan,
        dh.tinh_thanh,
        dh.phuong_xa,
        dh.dia_chi_cu_the,
        dh.chi_tiet_dia_chi,
        dh.don_vi_van_chuyen,
        dh.ma_van_don,
        dh.ngay_tao,
        dh.ngay_cap_nhat,
        dh.ngay_xac_nhan,
        dh.ngay_gui_hang,
        dh.ngay_giao_thanh_cong,
        dh.ngay_huy,
        dh.ngay_tu_choi,
        COUNT(ct.id)::int AS tong_so_san_pham,
        COALESCE(SUM(ct.so_luong), 0)::int AS tong_so_luong
      FROM public.don_giao_hang dh
      LEFT JOIN public.chi_tiet_don_giao_hang ct
        ON ct.don_giao_hang_id = dh.id
      WHERE dh.thanh_vien_id = $1
      GROUP BY dh.id
      ORDER BY dh.ngay_tao DESC, dh.id DESC
    `,
    [member.thanh_vien.id],
  );

  return result.rows.map((row) => ({
    id: row.id,
    ma_don_giao: row.ma_don_giao,
    the_thanh_vien_id: row.the_thanh_vien_id,
    trang_thai: row.trang_thai,
    tong_so_san_pham: toNumber(row.tong_so_san_pham),
    tong_so_luong: toNumber(row.tong_so_luong),
    ten_nguoi_nhan: row.ten_nguoi_nhan,
    so_dien_thoai_nhan: row.so_dien_thoai_nhan,
    tinh_thanh: row.tinh_thanh,
    phuong_xa: row.phuong_xa,
    dia_chi_cu_the: row.dia_chi_cu_the,
    chi_tiet_dia_chi: row.chi_tiet_dia_chi,
    don_vi_van_chuyen: row.don_vi_van_chuyen,
    ma_van_don: row.ma_van_don,
    ngay_tao: row.ngay_tao,
    ngay_cap_nhat: row.ngay_cap_nhat,
    ngay_xac_nhan: row.ngay_xac_nhan,
    ngay_gui_hang: row.ngay_gui_hang,
    ngay_giao_thanh_cong: row.ngay_giao_thanh_cong,
    ngay_huy: row.ngay_huy,
    ngay_tu_choi: row.ngay_tu_choi,
  }));
}

export async function getMemberDeliveryOrderDetail(
  maDon: string,
): Promise<MemberDeliveryOrderDetail> {
  const orderCode = normalizeText(maDon);

  if (!orderCode || orderCode.length > 100) {
    throw new MemberDeliveryOrderError(
      "INVALID_ORDER_CODE",
      "Mã đơn giao hàng không hợp lệ.",
    );
  }

  const member = await getCurrentMember();

  if (!member?.thanh_vien) {
    throw new MemberDeliveryOrderError(
      "MEMBER_NOT_FOUND",
      "Không tìm thấy thông tin thành viên.",
      401,
    );
  }

  const orderResult = await db.query(
    `
      SELECT
        dh.id,
        dh.ma_don_giao,
        dh.the_thanh_vien_id,
        dh.trang_thai,
        dh.ten_nguoi_nhan,
        dh.so_dien_thoai_nhan,
        dh.tinh_thanh,
        dh.phuong_xa,
        dh.dia_chi_cu_the,
        dh.chi_tiet_dia_chi,
        dh.don_vi_van_chuyen,
        dh.ma_van_don,
        dh.ghi_chu_giao_hang,
        dh.ly_do_huy,
        dh.ly_do_tu_choi,
        dh.ngay_tao,
        dh.ngay_cap_nhat,
        dh.ngay_xac_nhan,
        dh.ngay_gui_hang,
        dh.ngay_giao_thanh_cong,
        dh.ngay_huy,
        dh.ngay_tu_choi,
        COUNT(ct.id)::int AS tong_so_san_pham,
        COALESCE(SUM(ct.so_luong), 0)::int AS tong_so_luong
      FROM public.don_giao_hang dh
      LEFT JOIN public.chi_tiet_don_giao_hang ct
        ON ct.don_giao_hang_id = dh.id
      WHERE dh.ma_don_giao = $1
        AND dh.thanh_vien_id = $2
      GROUP BY dh.id
      LIMIT 1
    `,
    [orderCode, member.thanh_vien.id],
  );

  if (orderResult.rows.length === 0) {
    throw new MemberDeliveryOrderError(
      "ORDER_NOT_FOUND",
      "Không tìm thấy đơn hàng hoặc bạn không có quyền xem đơn hàng này.",
      404,
    );
  }

  const order = orderResult.rows[0];

  const itemResult = await db.query(
    `
      SELECT
        id,
        quyen_loi_the_thanh_vien_id,
        san_pham_id,
        ten_san_pham_luu AS ten_san_pham,
        anh_san_pham_luu AS anh_san_pham,
        so_luong
      FROM public.chi_tiet_don_giao_hang
      WHERE don_giao_hang_id = $1
      ORDER BY ngay_tao ASC, id ASC
    `,
    [order.id],
  );

  return {
    id: order.id,
    ma_don_giao: order.ma_don_giao,
    the_thanh_vien_id: order.the_thanh_vien_id,
    trang_thai: order.trang_thai,
    tong_so_san_pham: toNumber(order.tong_so_san_pham),
    tong_so_luong: toNumber(order.tong_so_luong),
    ten_nguoi_nhan: order.ten_nguoi_nhan,
    so_dien_thoai_nhan: order.so_dien_thoai_nhan,
    tinh_thanh: order.tinh_thanh,
    phuong_xa: order.phuong_xa,
    dia_chi_cu_the: order.dia_chi_cu_the,
    chi_tiet_dia_chi: order.chi_tiet_dia_chi,
    don_vi_van_chuyen: order.don_vi_van_chuyen,
    ma_van_don: order.ma_van_don,
    ngay_tao: order.ngay_tao,
    ngay_cap_nhat: order.ngay_cap_nhat,
    ngay_xac_nhan: order.ngay_xac_nhan,
    ngay_gui_hang: order.ngay_gui_hang,
    ngay_giao_thanh_cong: order.ngay_giao_thanh_cong,
    ngay_huy: order.ngay_huy,
    ngay_tu_choi: order.ngay_tu_choi,
    ghi_chu_giao_hang: order.ghi_chu_giao_hang,
    ly_do_huy: order.ly_do_huy,
    ly_do_tu_choi: order.ly_do_tu_choi,
    items: itemResult.rows.map((item) => ({
      id: item.id,
      quyen_loi_the_thanh_vien_id: item.quyen_loi_the_thanh_vien_id,
      san_pham_id: item.san_pham_id,
      ten_san_pham: item.ten_san_pham,
      anh_san_pham: item.anh_san_pham,
      so_luong: toNumber(item.so_luong),
    })),
  };
}

export async function createMemberDeliveryOrder(
  input: CreateMemberDeliveryOrderInput,
): Promise<MemberDeliveryOrderResult> {
  const cardId = normalizeText(input.theThanhVienId);
  const province = normalizeText(input.tinhThanh) || null;
  const ward = normalizeText(input.phuongXa) || null;
  const address = normalizeText(input.diaChiCuThe);
  const addressDetail = normalizeText(input.chiTietDiaChi) || null;
  const deliveryNote = normalizeText(input.ghiChuGiaoHang) || null;

  if (!isValidUuid(cardId)) {
    throw new MemberDeliveryOrderError(
      "INVALID_CARD_ID",
      "Mã thẻ thành viên không hợp lệ.",
    );
  }

  if (!Array.isArray(input.quyenLoiIds) || input.quyenLoiIds.length === 0) {
    throw new MemberDeliveryOrderError(
      "EMPTY_PRODUCTS",
      "Vui lòng chọn ít nhất một sản phẩm.",
    );
  }

  const benefitIds = input.quyenLoiIds.map((id) => normalizeText(id));

  if (
    benefitIds.some((id) => !isValidUuid(id)) ||
    new Set(benefitIds).size !== benefitIds.length
  ) {
    throw new MemberDeliveryOrderError(
      "INVALID_BENEFIT_IDS",
      "Danh sách sản phẩm được chọn không hợp lệ.",
    );
  }

  if (!address) {
    throw new MemberDeliveryOrderError(
      "ADDRESS_REQUIRED",
      "Vui lòng nhập địa chỉ nhận hàng.",
    );
  }

  const member = await getCurrentMember();

  if (!member?.thanh_vien) {
    throw new MemberDeliveryOrderError(
      "MEMBER_NOT_FOUND",
      "Không tìm thấy thông tin thành viên.",
      401,
    );
  }

  const recipientName = normalizeText(member.ho_ten);
  const recipientPhone = normalizePhone(normalizeText(member.so_dien_thoai));

  if (!recipientName) {
    throw new MemberDeliveryOrderError(
      "RECIPIENT_NAME_REQUIRED",
      "Tài khoản chưa có họ tên. Vui lòng cập nhật thông tin đăng ký.",
    );
  }

  if (!recipientPhone || !/^[0-9]{9,11}$/.test(recipientPhone)) {
    throw new MemberDeliveryOrderError(
      "INVALID_RECIPIENT_PHONE",
      "Số điện thoại đăng ký không hợp lệ. Vui lòng kiểm tra lại thông tin tài khoản.",
    );
  }

  const client = await db.connect();
  let transactionStarted = false;

  try {
    await client.query("BEGIN");
    transactionStarted = true;

    const cardResult = await client.query(
      `
        SELECT
          id,
          thanh_vien_id,
          trang_thai
        FROM public.the_thanh_vien
        WHERE id = $1
          AND thanh_vien_id = $2
        FOR UPDATE
      `,
      [cardId, member.thanh_vien.id],
    );

    if (cardResult.rows.length === 0) {
      throw new MemberDeliveryOrderError(
        "CARD_NOT_FOUND",
        "Thẻ thành viên không tồn tại hoặc không thuộc tài khoản của bạn.",
        404,
      );
    }

    const card = cardResult.rows[0];

    if (card.trang_thai !== "da_kich_hoat") {
      throw new MemberDeliveryOrderError(
        "CARD_NOT_ACTIVE",
        "Thẻ thành viên chưa được kích hoạt hoặc không còn hoạt động.",
      );
    }

    const existingOrder = await getExistingCardOrder(cardId, client);

    if (existingOrder) {
      throwExistingOrderError(existingOrder);
    }

    const benefitResult = await client.query(
      `
        SELECT
          ql.id,
          ql.san_pham_id,
          ql.ten_san_pham_luu AS ten_san_pham,
          COALESCE(
            NULLIF(ql.anh_san_pham_luu, ''),
            NULLIF(sp.anh_san_pham, '')
          ) AS anh_san_pham,
          ql.so_luong,
          ql.so_luong_da_dat,
          ql.so_luong_da_giao,
          sp.don_vi_tinh,
          sp.thuong_hieu
        FROM public.quyen_loi_the_thanh_vien ql
        LEFT JOIN public.san_pham sp
          ON sp.id = ql.san_pham_id
        WHERE ql.the_thanh_vien_id = $1
          AND ql.id = ANY($2::uuid[])
          AND ql.trang_thai = TRUE
        ORDER BY ql.id
        FOR UPDATE OF ql
      `,
      [cardId, benefitIds],
    );

    const benefits = benefitResult.rows as BenefitRow[];

    if (benefits.length !== benefitIds.length) {
      throw new MemberDeliveryOrderError(
        "BENEFIT_NOT_FOUND",
        "Một hoặc nhiều sản phẩm không thuộc quyền lợi của thẻ hoặc đã ngừng hoạt động.",
        409,
      );
    }

    for (const benefit of benefits) {
      const remaining =
        toNumber(benefit.so_luong) -
        toNumber(benefit.so_luong_da_dat) -
        toNumber(benefit.so_luong_da_giao);

      if (remaining <= 0) {
        throw new MemberDeliveryOrderError(
          "BENEFIT_OUT_OF_STOCK",
          `Sản phẩm "${benefit.ten_san_pham}" đã được đặt hết số lượng được nhận.`,
          409,
        );
      }
    }

    const orderCode = generateOrderCode();

    const orderResult = await client.query(
      `
        INSERT INTO public.don_giao_hang (
          ma_don_giao,
          the_thanh_vien_id,
          thanh_vien_id,
          trang_thai,
          ten_nguoi_nhan,
          so_dien_thoai_nhan,
          tinh_thanh,
          phuong_xa,
          dia_chi_cu_the,
          chi_tiet_dia_chi,
          ghi_chu_giao_hang,
          nguoi_tao_id
        )
        VALUES (
          $1, $2, $3, 'cho_xu_ly',
          $4, $5, $6, $7, $8, $9, $10, $11
        )
        RETURNING
          id,
          ma_don_giao,
          the_thanh_vien_id,
          thanh_vien_id,
          trang_thai,
          ngay_tao
      `,
      [
        orderCode,
        cardId,
        member.thanh_vien.id,
        recipientName,
        recipientPhone,
        province,
        ward,
        address,
        addressDetail,
        deliveryNote,
        member.id,
      ],
    );

    const order = orderResult.rows[0];

    for (const benefit of benefits) {
      const quantity =
        toNumber(benefit.so_luong) -
        toNumber(benefit.so_luong_da_dat) -
        toNumber(benefit.so_luong_da_giao);

      const updateResult = await client.query(
        `
          UPDATE public.quyen_loi_the_thanh_vien
          SET so_luong_da_dat = so_luong_da_dat + $1
          WHERE id = $2
            AND the_thanh_vien_id = $3
            AND trang_thai = TRUE
            AND (
              so_luong - so_luong_da_dat - so_luong_da_giao
            ) >= $1
          RETURNING id
        `,
        [quantity, benefit.id, cardId],
      );

      if (updateResult.rows.length === 0) {
        throw new MemberDeliveryOrderError(
          "BENEFIT_QUANTITY_CHANGED",
          `Số lượng sản phẩm "${benefit.ten_san_pham}" vừa thay đổi. Vui lòng tải lại danh sách quà.`,
          409,
        );
      }

      await client.query(
        `
          INSERT INTO public.chi_tiet_don_giao_hang (
            don_giao_hang_id,
            quyen_loi_the_thanh_vien_id,
            san_pham_id,
            ten_san_pham_luu,
            anh_san_pham_luu,
            so_luong
          )
          VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [
          order.id,
          benefit.id,
          benefit.san_pham_id,
          benefit.ten_san_pham,
          benefit.anh_san_pham,
          quantity,
        ],
      );
    }

    await client.query("COMMIT");
    transactionStarted = false;

    return {
      id: order.id,
      ma_don_giao: order.ma_don_giao,
      the_thanh_vien_id: order.the_thanh_vien_id,
      thanh_vien_id: order.thanh_vien_id,
      trang_thai: order.trang_thai,
      tong_so_san_pham: benefits.length,
      ngay_tao: order.ngay_tao,
    };
  } catch (error) {
    if (transactionStarted) {
      await client.query("ROLLBACK");
    }

    if (error instanceof MemberDeliveryOrderError) {
      throw error;
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: string }).code === "23505"
    ) {
      throw new MemberDeliveryOrderError(
        "ORDER_ALREADY_EXISTS",
        "Thẻ này đã có đơn hàng. Bạn chưa thể tạo thêm đơn mới.",
        409,
      );
    }

    throw error;
  } finally {
    client.release();
  }
}
