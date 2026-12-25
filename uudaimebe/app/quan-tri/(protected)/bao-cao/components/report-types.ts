export type AdminReportSummary = {
  tong_thanh_vien: number;
  thanh_vien_moi: number;
  tong_the: number;
  the_da_kich_hoat: number;
  tong_don: number;
  don_thanh_cong: number;
  don_da_huy: number;
};

export type AdminMemberGrowth = {
  thang: string;
  so_luong: number;
};

export type AdminOrderStatistics = {
  trang_thai: string;
  so_luong: number;
};

export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

export type ReportData = {
  summary: AdminReportSummary;
  memberGrowth: AdminMemberGrowth[];
  orderStatistics: AdminOrderStatistics[];
};
