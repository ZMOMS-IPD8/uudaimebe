import StaffMemberManager from "./components/StaffMemberManager";

export const instant = false;

export default function ThanhVienPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-400">
            Cộng Đồng Bầu / Nhân viên / Thành viên
          </p>

          <h1 className="mt-2 text-2xl font-bold text-[#102b55]">
            Quản lý thành viên
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Tra cứu hồ sơ, thông tin liên hệ và tình trạng thẻ thành viên thuộc
            chương trình Ưu Đãi Mẹ Bé.
          </p>
        </div>

        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-2xl text-[#ec068d]">
          ♙
        </div>
      </div>

      <StaffMemberManager />
    </div>
  );
}
