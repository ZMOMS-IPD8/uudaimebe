import type { AdminCardTemplate } from "../../components/card-template-types";

export type AdminTemplateProduct = {
  id: string;
  mau_the_id: string;
  san_pham_id: string;
  so_luong: number;
  thu_tu_hien_thi: number | null;
  trang_thai: boolean;
  ten_san_pham: string;
  slug: string;
  anh_san_pham: string | null;
  don_vi_tinh: string | null;
  thuong_hieu: string | null;
  gia_niem_yet: string;
};

export type AdminProductOption = {
  id: string;
  ten_san_pham: string;
  slug: string;
  anh_san_pham: string | null;
  don_vi_tinh: string | null;
  thuong_hieu: string | null;
  gia_niem_yet: string;
};

export type TemplateDetailResponse = {
  template: AdminCardTemplate;
  products: AdminTemplateProduct[];
};
