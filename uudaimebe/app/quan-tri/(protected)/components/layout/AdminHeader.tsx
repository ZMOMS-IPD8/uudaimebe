import type { AuthAccount } from "@/lib/auth/session";
import AdminLogoutButton from "./AdminLogoutButton";

type Props = {
  account: AuthAccount;
};

export default function AdminHeader({ account }: Props) {
  const initial = account.ho_ten?.trim().charAt(0).toUpperCase() || "Q";

  return (
    <header className="sticky top-0 z-30 hidden h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-6 backdrop-blur lg:flex lg:px-8">
      <div>
        <p className="text-sm font-semibold text-[#172B4D]">
          Trung tâm quản trị
        </p>
        <p className="mt-0.5 text-xs text-slate-400">
          Quản lý và vận hành hệ thống Ưu Đãi Mẹ Bé
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FCE7EF] text-sm font-bold text-[#D7407A]">
            {initial}
          </div>

          <div>
            <p className="text-sm font-semibold text-[#172B4D]">
              {account.ho_ten}
            </p>
            <p className="text-xs text-slate-400">Quản trị viên</p>
          </div>
        </div>

        <div className="h-8 w-px bg-slate-200" />

        <AdminLogoutButton />
      </div>
    </header>
  );
}
