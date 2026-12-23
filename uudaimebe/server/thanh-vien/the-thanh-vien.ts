import "server-only";

import { db } from "@/lib/db";
import { getCurrentMember } from "@/server/thanh-vien/auth";

export type MemberCardBenefit = {
  id: string;
  san_pham_id: string | null;
  ten_san_pham: string;
  anh_san_pham: string | null;
  thuong_hieu: string | null;
  don_vi_tinh: string | null;
  so_luong: number;
  so_luong_da_dat: number;
  so_luong_da_giao: number;
  so_luong_con_lai: number;
  trang_thai: boolean;
};

export type MemberActivatedCard = {
  id: string;
  mau_the_id: string;
  ten_the: string;
  ma_mau_the: string;
  anh_the: string | null;
  anh_bia: string | null;
  ngay_kich_hoat: Date | null;
  trang_thai: string;
  anh_minh_chung_kich_hoat: string | null;
  so_luong_quyen_loi: number;
  so_luong_san_pham_con_lai: number;

  // Thông tin kiểm soát đặt hàng
  co_don_hang: boolean;
  trang_thai_don_hang: string | null;
};

export type MemberActivatedCardDetail = MemberActivatedCard & {
  ghi_chu: string | null;
  quyen_loi: MemberCardBenefit[];
};

type CardRow = {
  id: string;
  mau_the_id: string;
  ten_the: string;
  ma_mau_the: string;
  anh_the: string | null;
  anh_bia: string | null;
  ngay_kich_hoat: Date | null;
  trang_thai: string;
  anh_minh_chung_kich_hoat: string | null;
  ghi_chu: string | null;
  co_don_hang: boolean;
  trang_thai_don_hang: string | null;
};

type BenefitRow = {
  id: string;
  the_thanh_vien_id: string;
  san_pham_id: string | null;
  ten_san_pham: string;
  anh_san_pham: string | null;
  thuong_hieu: string | null;
  don_vi_tinh: string | null;
  so_luong: number | string;
  so_luong_da_dat: number | string;
  so_luong_da_giao: number | string;
  so_luong_con_lai: number | string;
  trang_thai: boolean;
};

function toNumber(value: number | string | null | undefined): number {
  const number = Number(value ?? 0);

  return Number.isFinite(number) ? number : 0;
}

function mapBenefit(row: BenefitRow): MemberCardBenefit {
  return {
    id: row.id,
    san_pham_id: row.san_pham_id,
    ten_san_pham: row.ten_san_pham,
    anh_san_pham: row.anh_san_pham,
    thuong_hieu: row.thuong_hieu,
    don_vi_tinh: row.don_vi_tinh,
    so_luong: toNumber(row.so_luong),
    so_luong_da_dat: toNumber(row.so_luong_da_dat),
    so_luong_da_giao: toNumber(row.so_luong_da_giao),
    so_luong_con_lai: toNumber(row.so_luong_con_lai),
    trang_thai: row.trang_thai,
  };
}

async function getActivatedCardBenefits(
  cardIds: string[],
): Promise<Map<string, MemberCardBenefit[]>> {
  const benefitsByCard = new Map<string, MemberCardBenefit[]>();

  if (cardIds.length === 0) {
    return benefitsByCard;
  }

  const result = await db.query(
    `
      SELECT
        ql.id,
        ql.the_thanh_vien_id,
        ql.san_pham_id,
        ql.ten_san_pham_luu AS ten_san_pham,
        COALESCE(
          NULLIF(ql.anh_san_pham_luu, ''),
          NULLIF(sp.anh_san_pham, '')
        ) AS anh_san_pham,
        sp.thuong_hieu,
        sp.don_vi_tinh,
        ql.so_luong,
        ql.so_luong_da_dat,
        ql.so_luong_da_giao,
        GREATEST(
          ql.so_luong - ql.so_luong_da_dat - ql.so_luong_da_giao,
          0
        ) AS so_luong_con_lai,
        ql.trang_thai
      FROM public.quyen_loi_the_thanh_vien ql
      LEFT JOIN public.san_pham sp
        ON sp.id = ql.san_pham_id
      WHERE ql.the_thanh_vien_id = ANY($1::uuid[])
        AND ql.trang_thai = TRUE
      ORDER BY ql.ngay_tao ASC, ql.id ASC
    `,
    [cardIds],
  );

  for (const row of result.rows as BenefitRow[]) {
    const benefit = mapBenefit(row);
    const benefits = benefitsByCard.get(row.the_thanh_vien_id) ?? [];

    benefits.push(benefit);
    benefitsByCard.set(row.the_thanh_vien_id, benefits);
  }

  return benefitsByCard;
}

function mapCard(
  row: CardRow,
  benefits: MemberCardBenefit[],
): MemberActivatedCardDetail {
  return {
    id: row.id,
    mau_the_id: row.mau_the_id,
    ten_the: row.ten_the,
    ma_mau_the: row.ma_mau_the,
    anh_the: row.anh_the,
    anh_bia: row.anh_bia,
    ngay_kich_hoat: row.ngay_kich_hoat,
    trang_thai: row.trang_thai,
    anh_minh_chung_kich_hoat: row.anh_minh_chung_kich_hoat,
    so_luong_quyen_loi: benefits.length,
    so_luong_san_pham_con_lai: benefits.reduce(
      (total, benefit) => total + benefit.so_luong_con_lai,
      0,
    ),
    co_don_hang: row.co_don_hang,
    trang_thai_don_hang: row.trang_thai_don_hang,
    ghi_chu: row.ghi_chu,
    quyen_loi: benefits,
  };
}

const CARD_SELECT = `
  SELECT
    tt.id,
    tt.mau_the_id,
    COALESCE(
      NULLIF(tt.ten_mau_the_luu, ''),
      mt.ten_the
    ) AS ten_the,
    mt.ma_the AS ma_mau_the,
    mt.anh_the,
    mt.anh_bia,
    tt.ngay_kich_hoat,
    tt.trang_thai,
    tt.anh_minh_chung_kich_hoat,
    tt.ghi_chu,

    EXISTS (
      SELECT 1
      FROM public.don_giao_hang dh
      WHERE dh.the_thanh_vien_id = tt.id
        AND dh.trang_thai NOT IN ('da_huy', 'tu_choi')
    ) AS co_don_hang,

    (
      SELECT dh.trang_thai
      FROM public.don_giao_hang dh
      WHERE dh.the_thanh_vien_id = tt.id
        AND dh.trang_thai NOT IN ('da_huy', 'tu_choi')
      ORDER BY dh.ngay_tao DESC, dh.id DESC
      LIMIT 1
    ) AS trang_thai_don_hang

  FROM public.the_thanh_vien tt
  INNER JOIN public.mau_the_thanh_vien mt
    ON mt.id = tt.mau_the_id
  WHERE tt.thanh_vien_id = $1
    AND tt.trang_thai = 'da_kich_hoat'
`;

export async function getMemberActivatedCards(): Promise<
  MemberActivatedCard[]
> {
  const member = await getCurrentMember();

  if (!member?.thanh_vien) {
    return [];
  }

  const result = await db.query(
    `${CARD_SELECT}
     ORDER BY tt.ngay_kich_hoat DESC NULLS LAST, tt.ngay_tao DESC`,
    [member.thanh_vien.id],
  );

  const cards = result.rows as CardRow[];

  if (cards.length === 0) {
    return [];
  }

  const cardIds = cards.map((card) => card.id);
  const benefitsByCard = await getActivatedCardBenefits(cardIds);

  return cards.map((card) => {
    const benefits = benefitsByCard.get(card.id) ?? [];
    const detail = mapCard(card, benefits);

    return {
      id: detail.id,
      mau_the_id: detail.mau_the_id,
      ten_the: detail.ten_the,
      ma_mau_the: detail.ma_mau_the,
      anh_the: detail.anh_the,
      anh_bia: detail.anh_bia,
      ngay_kich_hoat: detail.ngay_kich_hoat,
      trang_thai: detail.trang_thai,
      anh_minh_chung_kich_hoat: detail.anh_minh_chung_kich_hoat,
      so_luong_quyen_loi: detail.so_luong_quyen_loi,
      so_luong_san_pham_con_lai: detail.so_luong_san_pham_con_lai,
      co_don_hang: detail.co_don_hang,
      trang_thai_don_hang: detail.trang_thai_don_hang,
    };
  });
}

export async function getMemberActivatedCardDetail(
  cardId: string,
): Promise<MemberActivatedCardDetail | null> {
  const isValidUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      cardId,
    );

  if (!isValidUuid) {
    return null;
  }

  const member = await getCurrentMember();

  if (!member?.thanh_vien) {
    return null;
  }

  const result = await db.query(
    `${CARD_SELECT}
     AND tt.id = $2
     LIMIT 1`,
    [member.thanh_vien.id, cardId],
  );

  if (result.rows.length === 0) {
    return null;
  }

  const card = result.rows[0] as CardRow;

  const benefitsByCard = await getActivatedCardBenefits([card.id]);
  const benefits = benefitsByCard.get(card.id) ?? [];

  return mapCard(card, benefits);
}
