export type AdminMember = {
  id: string;
  tai_khoan_id: string;
  ho_ten: string;
  email: string | null;
  so_dien_thoai: string | null;
  loai_thanh_vien: string | null;
  ngay_du_sinh: string | null;
  ngay_sinh_cua_be: string | null;
  tinh_thanh_dang_song: string | null;
  ghi_chu: string | null;
  trang_thai: boolean;
  nhan_vien_phu_trach_id: string | null;
  ten_nhan_vien_phu_trach: string | null;
  ngay_tao: string;
};

export type AdminMemberFilters = {
  search?: string;
  loaiThanhVien?: string;
  trangThai?: boolean;
  page?: number;
  limit?: number;
};

export type UpdateAdminMemberInput = {
  ho_ten?: string;
  email?: string | null;
  so_dien_thoai?: string | null;
  loai_thanh_vien?: "me_bau" | "me_bim";
  ngay_du_sinh?: string | null;
  ngay_sinh_cua_be?: string | null;
  tinh_thanh_dang_song?: string | null;
  ghi_chu?: string | null;
  trang_thai?: boolean;
};
