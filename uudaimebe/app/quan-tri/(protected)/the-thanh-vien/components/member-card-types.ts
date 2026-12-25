export type AdminMemberCard = {
  id: string;
  thanh_vien_id: string;
  mau_the_id: string;
  ten_mau_the_luu: string | null;
  trang_thai: string;
  ngay_kich_hoat: string | null;
  ngay_tao: string;
  nguoi_kich_hoat_id: string | null;
  ho_ten: string;
  so_dien_thoai: string | null;
  ten_the: string | null;
  ten_nguoi_kich_hoat: string | null;
};

export type MemberCardListData = {
  rows: AdminMemberCard[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type MemberCardApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

export type MemberCardFilters = {
  search: string;
  soDienThoai: string;
  trangThai: string;
  mauTheId: string;
  tuNgayKichHoat: string;
  denNgayKichHoat: string;
  page: number;
  limit: number;
};

export type MemberCardTemplateOption = {
  id: string;
  ten_the: string;
};

export type MemberCardTemplateListData = {
  rows: MemberCardTemplateOption[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};
