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

export type MemberListData = {
  rows: AdminMember[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type MemberDetailData = {
  member: AdminMember;
  cards: AdminMemberCard[];
};

export type MemberApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

export type MemberFilters = {
  search: string;
  loaiThanhVien: string;
  trangThai: string;
  page: number;
  limit: number;
};

export type UpdateMemberInput = {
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
