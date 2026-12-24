export type AdminSystemLog = {
  id: number;
  nguoi_thuc_hien_id: string | null;
  ten_nguoi_thuc_hien: string | null;
  hanh_dong: string;
  loai_doi_tuong: string | null;
  doi_tuong_id: string | null;
  du_lieu_cu: Record<string, unknown> | null;
  du_lieu_moi: Record<string, unknown> | null;
  ngay_tao: string;
};

export type AdminSystemLogFilters = {
  search?: string;
  hanhDong?: string;
  loaiDoiTuong?: string;
  nguoiThucHienId?: string;
  tuNgay?: string;
  denNgay?: string;
  page?: number;
  limit?: number;
};
