export type DeliveryOrder = {
  id: string;
  ma_don_giao: string;
  thanh_vien_id: string;
  ho_ten_thanh_vien: string | null;
  so_dien_thoai_thanh_vien: string | null;
  ma_van_don: string | null;
  don_vi_van_chuyen: string | null;
  trang_thai: string;
  ngay_tao: string | Date;
};

export type DeliveryOrderPagination = {
  trang: number;
  moiTrang: number;
  tong: number;
  tongTrang: number;
};

export type DeliveryOrderFilters = {
  tuKhoa: string;
  trangThai: string;
  tuNgay: string;
  denNgay: string;
  sapXepTheo: string;
  thuTuSapXep: "asc" | "desc";
};

export const DEFAULT_FILTERS: DeliveryOrderFilters = {
  tuKhoa: "",
  trangThai: "",
  tuNgay: "",
  denNgay: "",
  sapXepTheo: "ngay_tao",
  thuTuSapXep: "desc",
};

export const DEFAULT_PAGINATION: DeliveryOrderPagination = {
  trang: 1,
  moiTrang: 20,
  tong: 0,
  tongTrang: 0,
};

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

export const DELIVERY_SORT_FIELDS = [
  {
    value: "ngay_tao",
    label: "Ngày tạo đơn",
  },
  {
    value: "ma_don_giao",
    label: "Mã đơn hàng",
  },
  {
    value: "ho_ten_thanh_vien",
    label: "Tên thành viên",
  },
  {
    value: "trang_thai",
    label: "Trạng thái đơn hàng",
  },
] as const;

export const DELIVERY_STATUSES = [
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
    label: "Từ chối",
    style: "bg-slate-100 text-slate-600 ring-slate-200",
  },
] as const;
