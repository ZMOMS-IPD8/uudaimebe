export type AdminCardBenefit = {
  id: string;
  the_thanh_vien_id: string;
  san_pham_id: string | null;
  ten_san_pham_luu: string;
  ma_san_pham_luu: string | null;
  anh_san_pham_luu: string | null;
  so_luong: number;
  so_luong_da_dat: number;
  so_luong_da_giao: number;
  trang_thai: boolean;
  ngay_tao: string;
};

export type AdminCardBenefitListParams = {
  search?: string;
  trangThai?: boolean;
  page?: number;
  limit?: number;
};

export type AdminCardBenefitListData = {
  rows: AdminCardBenefit[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type UpdateAdminCardBenefitInput = {
  ten_san_pham_luu: string;
  ma_san_pham_luu?: string | null;
  anh_san_pham_luu?: string | null;
  so_luong: number;
  trang_thai: boolean;
};
