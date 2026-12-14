export interface MembershipTemplate {
  id: string;
  ma_goi: string;
  ten_goi: string;
  slug: string;
  mo_ta: string | null;
  noi_dung_chi_tiet: string | null;
  anh_goi: string | null;
  anh_bia: string | null;
  thoi_han_ngay: number | null;
  gia_niem_yet: string;
  gia_ban: string;
  thu_tu_hien_thi: number | null;
}

export interface TemplateProduct {
  id: string;
  ma_san_pham: string;
  ten_san_pham: string;
  slug: string | null;
  mo_ta: string | null;
  anh_san_pham: string | null;
  anh_phu: string[] | null;
  thuong_hieu: string | null;
  don_vi_tinh: string | null;
  so_luong: number;
  thu_tu_hien_thi: number | null;
}

export interface MembershipTemplateDetail extends MembershipTemplate {
  san_pham: TemplateProduct[];
}

export interface MembershipTemplateResponse {
  success: boolean;
  message: string;
  data: MembershipTemplate[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  } | null;
}

export interface MembershipTemplateDetailResponse {
  success: boolean;
  message: string;
  data: MembershipTemplateDetail | null;
}
