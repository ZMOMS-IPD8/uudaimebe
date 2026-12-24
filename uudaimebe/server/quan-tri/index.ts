export * from "./auth";

export {
  getAdminOverviewStats,
  getAdminRecentMembers,
  getAdminRecentOrders,
} from "./tong-quan/queries";

export {
  getAdminMembers,
  getAdminMemberById,
  getAdminMemberCards as getAdminCardsByMemberId,
} from "./thanh-vien/queries";

export {
  updateAdminMember,
  setAdminMemberStatus,
} from "./thanh-vien/mutations";

export {
  getAdminMemberCards,
  getAdminMemberCardById,
} from "./the-thanh-vien/queries";

export { cancelAdminMemberCard } from "./the-thanh-vien/mutations";

export {
  getAdminCardTemplates,
  getAdminCardTemplateById,
  getAdminTemplateProducts,
} from "./mau-the-thanh-vien/queries";

export {
  createAdminCardTemplate,
  updateAdminCardTemplate,
  setAdminTemplateProducts,
} from "./mau-the-thanh-vien/mutations";

export {
  getAdminCardBenefits,
  getAdminCardBenefitById,
} from "./quyen-loi-the/queries";

export {
  updateAdminCardBenefit,
  setAdminCardBenefitStatus,
} from "./quyen-loi-the/mutations";

export { getAdminProducts, getAdminProductById } from "./san-pham/queries";

export {
  createAdminProduct,
  updateAdminProduct,
  setAdminProductStatus,
} from "./san-pham/mutations";

export {
  getAdminDeliveryOrders,
  getAdminDeliveryOrderById,
} from "./don-giao-hang/queries";

export { updateAdminOrderShipping } from "./don-giao-hang/mutations";

export {
  getAdminStaff,
  getAdminStaffById,
  getAdminStaffMembers,
} from "./nhan-vien/queries";

export { updateAdminStaff } from "./nhan-vien/mutations";

export {
  getAdminReportSummary,
  getAdminMemberGrowth,
  getAdminOrderStatistics,
} from "./bao-cao/queries";

export {
  getAdminSystemLogs,
  getAdminSystemLogById,
} from "./nhat-ky-he-thong/queries";
