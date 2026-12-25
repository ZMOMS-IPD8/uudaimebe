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

export type AdminProductListResponse = {
  rows: AdminProduct[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ProductStatusFilter = "all" | "active" | "inactive";

export type ProductSubmitValues = {
  ten_san_pham: string;
  slug: string;
  mo_ta: string | null;
  anh_san_pham: string | null;
  anh_phu: string[];
  thuong_hieu: string | null;
  don_vi_tinh: string | null;
  gia_niem_yet: number;
  trang_thai: boolean;
};

export type ProductImageValues = {
  anh_san_pham: string | null;
  anh_phu: string[];
};
