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
  trang_thai: string;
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

export type AdminDeliveryOrderFilters = {
  search?: string;
  trangThai?: string;
  tuNgay?: string;
  denNgay?: string;
  page?: number;
  limit?: number;
};

export type AdminShippingInput = {
  don_vi_van_chuyen: string;
  ma_van_don: string;
  ghi_chu_giao_hang?: string | null;
  ghi_chu_noi_bo?: string | null;
};
