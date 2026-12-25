export type AdminMemberCard = {
  id: string;
  thanh_vien_id: string;
  mau_the_id: string;
  ten_mau_the_luu: string | null;
  trang_thai: string;
  ngay_kich_hoat: string | null;
  ngay_tao: string;
  ho_ten: string;
  so_dien_thoai: string | null;
  ten_the: string;
  nguoi_kich_hoat_id: string | null;
  ten_nguoi_kich_hoat: string | null;
};

export type AdminMemberCardFilters = {
  search?: string;
  soDienThoai?: string;
  trangThai?: string;
  mauTheId?: string;
  tuNgayKichHoat?: string;
  denNgayKichHoat?: string;
  page?: number;
  limit?: number;
};

export type AdminMemberCardTemplate = {
  id: string;
  ten_the: string;
};
