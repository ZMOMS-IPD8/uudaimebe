export type AdminProduct = {
  id: string;
  ten_san_pham: string;
  mo_ta: string | null;
  anh_san_pham: string | null;
  trang_thai: boolean;
  slug: string;
  don_vi_tinh: string | null;
  thuong_hieu: string | null;
  anh_phu: string[];
  gia_niem_yet: number;
  ngay_tao: string;
  ngay_cap_nhat: string;
};

export type AdminProductInput = {
  ten_san_pham: string;
  mo_ta?: string | null;
  anh_san_pham?: string | null;
  trang_thai?: boolean;
  slug: string;
  don_vi_tinh?: string | null;
  thuong_hieu?: string | null;
  anh_phu?: string[];
  gia_niem_yet?: number;
};

export type AdminProductImageInput = {
  anh_san_pham: string | null;
  anh_phu: string[];
};
