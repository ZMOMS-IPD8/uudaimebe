export type AdminCardTemplate = {
  id: string;
  ten_the: string;
  slug: string;
  mo_ta: string | null;
  noi_dung_chi_tiet: string | null;
  anh_the: string | null;
  anh_bia: string | null;
  gia_niem_yet: string;
  gia_ban: string;
  trang_thai: boolean;
  thu_tu_hien_thi: number | null;
  ngay_tao: string;
  ngay_cap_nhat: string;
};

export type AdminCardTemplateListResponse = {
  rows: AdminCardTemplate[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type TemplateStatusFilter = "all" | "active" | "inactive";
