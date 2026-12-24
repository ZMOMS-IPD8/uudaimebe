export const ORDER_MANAGER_ORDER_STATUSES = [
  "cho_xu_ly",
  "da_xac_nhan",
  "dang_giao",
  "giao_thanh_cong",
  "da_huy",
  "tu_choi",
] as const;

export type OrderManagerOrderStatus =
  (typeof ORDER_MANAGER_ORDER_STATUSES)[number];

export type OrderManagerOrder = {
  id: string;
  ma_don_giao: string;
  thanh_vien_id: string;
  the_thanh_vien_id: string;
  ten_nguoi_nhan: string;
  so_dien_thoai_nhan: string;
  tinh_thanh: string | null;
  phuong_xa: string | null;
  dia_chi_cu_the: string;
  chi_tiet_dia_chi: string | null;
  trang_thai: OrderManagerOrderStatus;
  don_vi_van_chuyen: string | null;
  ma_van_don: string | null;
  ghi_chu_giao_hang: string | null;
  ngay_tao: string;
  ngay_cap_nhat: string;
  ngay_xac_nhan: string | null;
  ngay_gui_hang: string | null;
  ngay_giao_thanh_cong: string | null;
  ngay_huy: string | null;
  ngay_tu_choi: string | null;
  ly_do_huy: string | null;
  ghi_chu_noi_bo: string | null;
  ly_do_tu_choi: string | null;
  ten_thanh_vien: string | null;
  so_dien_thoai_thanh_vien: string | null;
  tong_so_san_pham: number;
  tong_so_luong: number;
};

export type OrderManagerActivatedCard = {
  id: string;
  ten_mau_the_luu: string | null;
  trang_thai: string;
  ngay_kich_hoat: string | null;
  anh_minh_chung_kich_hoat: string | null;
  ten_nguoi_kich_hoat: string | null;
};

export type OrderManagerOrderItem = {
  id: string;
  quyen_loi_the_thanh_vien_id: string;
  san_pham_id: string | null;
  ma_san_pham_luu: string | null;
  ten_san_pham_luu: string;
  anh_san_pham_luu: string | null;
  so_luong: number;
};

export type OrderManagerOrderDetail = OrderManagerOrder & {
  activated_card: OrderManagerActivatedCard | null;
  items: OrderManagerOrderItem[];
};

export type OrderManagerOrderSearchInput = {
  search?: string;
  status?: OrderManagerOrderStatus | "";
  carrier?: string;
  fromDate?: string;
  toDate?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

export type OrderManagerOrderPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type OrderManagerOrderListResult = {
  data: OrderManagerOrder[];
  pagination: OrderManagerOrderPagination;
};

export type OrderManagerDashboard = {
  total: number;
  cho_xu_ly: number;
  da_xac_nhan: number;
  dang_giao: number;
  giao_thanh_cong: number;
  da_huy: number;
  tu_choi: number;
};

export type OrderManagerOrderAction =
  | { type: "approve" }
  | { type: "reject"; reason: string }
  | {
      type: "ship";
      carrier: string;
      trackingCode: string;
      shippingNote?: string;
    }
  | {
      type: "edit_shipping";
      carrier: string;
      trackingCode: string;
      shippingNote?: string;
    }
  | { type: "deliver" }
  | { type: "delivery_failed"; reason: string };
