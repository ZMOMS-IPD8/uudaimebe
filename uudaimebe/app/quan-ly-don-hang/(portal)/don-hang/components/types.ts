export type OrderManagerOrderStatus =
  | "cho_xu_ly"
  | "da_xac_nhan"
  | "dang_giao"
  | "giao_thanh_cong"
  | "da_huy"
  | "tu_choi";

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

export type OrderManagerFilters = {
  search: string;
  status: string;
  carrier: string;
  fromDate: string;
  toDate: string;
  sortBy: string;
  sortOrder: "asc" | "desc";
};

export type OrderManagerPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export const DEFAULT_FILTERS: OrderManagerFilters = {
  search: "",
  status: "",
  carrier: "",
  fromDate: "",
  toDate: "",
  sortBy: "ngay_tao",
  sortOrder: "desc",
};

export const DEFAULT_PAGINATION: OrderManagerPagination = {
  page: 1,
  limit: 20,
  total: 0,
  totalPages: 0,
};

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

export const ORDER_MANAGER_STATUSES = [
  {
    value: "cho_xu_ly",
    label: "Chờ xử lý",
    style: "bg-amber-50 text-amber-700 ring-amber-200",
  },
  {
    value: "da_xac_nhan",
    label: "Đã xác nhận",
    style: "bg-blue-50 text-blue-700 ring-blue-200",
  },
  {
    value: "dang_giao",
    label: "Đang giao",
    style: "bg-violet-50 text-violet-700 ring-violet-200",
  },
  {
    value: "giao_thanh_cong",
    label: "Giao thành công",
    style: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  },
  {
    value: "da_huy",
    label: "Đã hủy",
    style: "bg-rose-50 text-rose-700 ring-rose-200",
  },
  {
    value: "tu_choi",
    label: "Đã từ chối",
    style: "bg-slate-100 text-slate-600 ring-slate-200",
  },
] as const;

export const ORDER_MANAGER_SORT_FIELDS = [
  {
    value: "ngay_tao",
    label: "Ngày tạo đơn",
  },
  {
    value: "ma_don_giao",
    label: "Mã đơn hàng",
  },
  {
    value: "ten_nguoi_nhan",
    label: "Tên người nhận",
  },
  {
    value: "trang_thai",
    label: "Trạng thái đơn hàng",
  },
] as const;
