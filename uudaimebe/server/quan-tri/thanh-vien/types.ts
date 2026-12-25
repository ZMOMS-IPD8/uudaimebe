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

export type AdminMemberCard = {
  id: string;
  trang_thai: string;
  ngay_kich_hoat: string | null;
  ngay_tao: string;
  ten_mau_the_luu: string | null;
  ten_the: string | null;
};

export type AdminMemberFilters = {
  search?: string;
  loaiThanhVien?: string;
  trangThai?: boolean;
  page?: number;
  limit?: number;
};

export type AdminMemberListData = {
  rows: AdminMember[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type AdminMemberDetailData = {
  member: AdminMember;
  cards: AdminMemberCard[];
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
