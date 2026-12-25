export type DeliveryOrderStatus =
  | "cho_xu_ly"
  | "da_xac_nhan"
  | "dang_giao"
  | "giao_thanh_cong"
  | "da_huy"
  | "tu_choi";

export type AdminDeliveryOrder = {
  id: string;
  ma_don_giao: string;
  the_thanh_vien_id: string;
  thanh_vien_id: string;
  ten_nguoi_nhan: string;
  so_dien_thoai_nhan: string;
  tinh_thanh: string | null;
  phuong_xa: string | null;
  dia_chi_cu_the: string;
  chi_tiet_dia_chi: string | null;
  trang_thai: DeliveryOrderStatus;
  don_vi_van_chuyen: string | null;
  ma_van_don: string | null;
  ghi_chu_giao_hang: string | null;
  nguoi_tao_id: string | null;
  ngay_tao: string;
  ngay_cap_nhat: string;
  ngay_xac_nhan: string | null;
  ngay_gui_hang: string | null;
  ngay_giao_thanh_cong: string | null;
  ngay_huy: string | null;
  ly_do_huy: string | null;
  ghi_chu_noi_bo: string | null;
  ngay_tu_choi: string | null;
  ly_do_tu_choi: string | null;
  ten_thanh_vien: string;
  so_dien_thoai_thanh_vien: string | null;
};

export type AdminDeliveryOrderDetail = {
  id: string;
  don_giao_hang_id: string;
  quyen_loi_the_thanh_vien_id: string;
  san_pham_id: string | null;
  ma_san_pham_luu: string | null;
  ten_san_pham_luu: string;
  anh_san_pham_luu: string | null;
  so_luong: number;
  ngay_tao: string;
};

export type AdminDeliveryOrderWithDetails = AdminDeliveryOrder & {
  chi_tiet: AdminDeliveryOrderDetail[];
};

export type AdminDeliveryOrderListData = {
  rows: AdminDeliveryOrder[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type AdminDeliveryOrderApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

export type DeliveryOrderFilters = {
  search: string;
  trangThai: DeliveryOrderStatus | "";
  tuNgay: string;
  denNgay: string;
};

export type AdminShippingInput = {
  don_vi_van_chuyen: string;
  ma_van_don: string;
  ghi_chu_giao_hang: string;
  ghi_chu_noi_bo: string;
};

export type DeliveryOrderStatsData = {
  tongDon: number;
  choXuLy: number;
  daXacNhan: number;
  dangGiao: number;
  daKetThuc: number;
};
