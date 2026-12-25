export type AdminOverviewStats = {
  tong_thanh_vien: number;
  tong_me_bau: number;
  tong_me_bim: number;
  tong_the_thanh_vien: number;
  the_da_kich_hoat: number;
  the_chua_kich_hoat: number;
  tong_don_giao: number;
  don_cho_xu_ly: number;
  don_dang_giao: number;
  don_giao_thanh_cong: number;
  tong_san_pham: number;
  tong_nhan_vien: number;
};

export type AdminRecentMember = {
  id: string;
  ho_ten: string;
  so_dien_thoai: string | null;
  loai_thanh_vien: string | null;
  ngay_tao: string;
};

export type AdminRecentOrder = {
  id: string;
  ma_don_giao: string;
  ten_nguoi_nhan: string;
  so_dien_thoai_nhan: string;
  trang_thai: string;
  ngay_tao: string;
};

export type DashboardData = {
  overview: AdminOverviewStats;
  recentMembers: AdminRecentMember[];
  recentOrders: AdminRecentOrder[];
};

export type DashboardApiResponse = {
  success: boolean;
  message?: string;
  data?: DashboardData;
};

export type DashboardIconType =
  | "members"
  | "cards"
  | "orders"
  | "products"
  | "staff"
  | "reports"
  | "audit"
  | "benefits";

export type DashboardModule = {
  title: string;
  description: string;
  href: string;
  icon: DashboardIconType;
};
