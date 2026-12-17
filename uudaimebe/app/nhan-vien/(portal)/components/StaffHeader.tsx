import type { AuthAccount } from "@/lib/auth/session";

type Props = {
  staff: AuthAccount;
};

export default function StaffHeader({ staff }: Props) {
  const initial = staff.ho_ten.trim().charAt(0).toUpperCase() || "N";

  return (
    <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur sm:px-8">
      <div>
        <p className="text-xs text-slate-400">ZMoms / Nhân viên</p>
        <p className="mt-1 text-sm font-bold text-[#102b55]">
          Không gian làm việc
        </p>
      </div>

      <div className="flex items-center gap-3 sm:gap-5">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-bold text-slate-800">{staff.ho_ten}</p>
          <p className="mt-0.5 text-xs text-slate-400">Nhân viên</p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-50 text-sm font-bold text-[#ec068d] ring-2 ring-pink-100">
          {initial}
        </div>
      </div>
    </header>
  );
}
