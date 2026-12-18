import Image from "next/image";
import type { AuthAccount } from "@/lib/auth/session";

type Props = {
  staff: AuthAccount;
};

export default function StaffHeader({ staff }: Props) {
  const initial = staff.ho_ten.trim().charAt(0).toUpperCase() || "N";

  return (
    <header className="sticky top-0 z-20 flex h-[68px] shrink-0 items-center justify-between border-b border-border bg-white/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Breadcrumb and page context */}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <Image
            src="/logo-cdb.png"
            alt="Cộng Đồng Bầu"
            width={22}
            height={22}
            className="h-[22px] w-[22px] shrink-0 object-contain"
          />

          <p className="truncate text-xs font-medium text-text-muted">
            Cộng Đồng Bầu
            <span className="mx-1.5 text-border">/</span>
            Nhân viên
          </p>
        </div>

        <p className="mt-1 text-sm font-bold text-foreground">
          Không gian làm việc
        </p>
      </div>

      {/* Staff information */}
      <div className="flex shrink-0 items-center gap-3 sm:gap-4">
        <div className="hidden text-right sm:block">
          <p className="max-w-[180px] truncate text-sm font-semibold text-foreground">
            {staff.ho_ten}
          </p>

          <p className="mt-0.5 text-xs text-text-muted">
            Nhân viên chương trình
          </p>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/15 bg-primary-light text-sm font-bold text-primary ring-2 ring-primary/5">
          {initial}
        </div>
      </div>
    </header>
  );
}
