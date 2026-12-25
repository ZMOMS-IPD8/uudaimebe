export type AdminCardTemplate = {
  id: string;
  ten_the: string;
  slug: string;
  mo_ta: string | null;
  noi_dung_chi_tiet: string | null;
  anh_the: string | null;
  anh_bia: string | null;
  gia_niem_yet: string;
  gia_ban: string;
  trang_thai: boolean;
  thu_tu_hien_thi: number | null;
  ngay_tao: string;
  ngay_cap_nhat: string;
};

export type AdminCardTemplateInput = {
  ten_the: string;
  slug: string;
  mo_ta?: string | null;
  noi_dung_chi_tiet?: string | null;
  gia_niem_yet: number;
  gia_ban: number;
  trang_thai?: boolean;
  thu_tu_hien_thi?: number;
};

export type AdminCardTemplateImageInput = {
  anh_the?: string | null;
  anh_bia?: string | null;
};

export type AdminTemplateProduct = {
  id: string;
  mau_the_id: string;
  san_pham_id: string;
  so_luong: number;
  thu_tu_hien_thi: number | null;
  trang_thai: boolean;
  ten_san_pham: string;
  slug: string;
  anh_san_pham: string | null;
  don_vi_tinh: string | null;
  thuong_hieu: string | null;
  gia_niem_yet: string;
};

export type AdminTemplateProductInput = {
  san_pham_id: string;
  so_luong: number;
  thu_tu_hien_thi?: number;
  trang_thai?: boolean;
};
