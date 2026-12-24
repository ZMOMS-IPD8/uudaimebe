export type AdminStaff = {
  id: string;
  ho_ten: string;
  email: string | null;
  so_dien_thoai: string | null;
  vai_tro: string;
  trang_thai: boolean;
  ngay_tao: string;
  ngay_cap_nhat: string;
  tong_thanh_vien_phu_trach: number;
  tong_the_da_kich_hoat: number;
};

export type AdminStaffFilters = {
  search?: string;
  trangThai?: boolean;
  page?: number;
  limit?: number;
};

export type UpdateAdminStaffInput = {
  ho_ten?: string;
  email?: string | null;
  so_dien_thoai?: string | null;
  trang_thai?: boolean;
};
