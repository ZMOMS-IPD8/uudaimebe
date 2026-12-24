export type AdminCardTemplate = {
  id: string;
  ma_the: string;
  ten_the: string;
  slug: string;
  mo_ta: string | null;
  noi_dung_chi_tiet: string | null;
  anh_the: string | null;
  anh_bia: string | null;
  gia_niem_yet: number;
  gia_ban: number;
  trang_thai: boolean;
  thu_tu_hien_thi: number | null;
  ngay_tao: string;
  ngay_cap_nhat: string;
};

export type AdminCardTemplateInput = {
  ma_the: string;
  ten_the: string;
  slug: string;
  mo_ta?: string | null;
  noi_dung_chi_tiet?: string | null;
  anh_the?: string | null;
  anh_bia?: string | null;
  gia_niem_yet?: number;
  gia_ban?: number;
  trang_thai?: boolean;
  thu_tu_hien_thi?: number;
};

export type AdminTemplateProductInput = {
  san_pham_id: string;
  so_luong: number;
  thu_tu_hien_thi?: number;
  trang_thai?: boolean;
};
