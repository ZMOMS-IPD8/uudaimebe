export type PriceValue = number | string;

export interface MembershipTemplate {
  id: string;
  ma_the: string;
  ten_the: string;
  slug: string;
  mo_ta: string | null;
  anh_the: string | null;
  anh_bia: string | null;
  noi_dung_chi_tiet: string | null;
  gia_niem_yet: PriceValue;
  gia_ban: PriceValue;
  trang_thai: boolean;
  thu_tu_hien_thi: number | null;
  ngay_tao: string;
  ngay_cap_nhat: string;
}

export interface TemplateProduct {
  id: string;
  ma_san_pham: string;
  ten_san_pham: string;
  slug: string;
  mo_ta: string | null;
  anh_san_pham: string | null;
  anh_phu: string[];
  thuong_hieu: string | null;
  don_vi_tinh: string | null;
  gia_niem_yet: PriceValue;
  trang_thai: boolean;
  so_luong: number;
  thu_tu_hien_thi: number | null;
}

export interface MembershipTemplateDetail extends MembershipTemplate {
  san_pham: TemplateProduct[];
}

export interface MembershipTemplatePagination {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

export interface MembershipTemplateResponse {
  success: boolean;
  message: string;
  data: MembershipTemplate[];
  pagination: MembershipTemplatePagination | null;
}

export interface MembershipTemplateDetailResponse {
  success: boolean;
  message: string;
  data: MembershipTemplateDetail | null;
}
