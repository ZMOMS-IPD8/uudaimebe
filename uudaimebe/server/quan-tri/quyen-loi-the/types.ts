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
  ten_nguoi_nhan: string | null;
  so_dien_thoai: string | null;
  ten_mau_the: string | null;
};

export type UpdateAdminCardBenefitInput = {
  ten_san_pham_luu: string;
  ma_san_pham_luu?: string | null;
  anh_san_pham_luu?: string | null;
  so_luong: number;
  trang_thai: boolean;
};
