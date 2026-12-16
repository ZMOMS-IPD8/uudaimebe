import type { ReactNode } from "react";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { HomeHeader, HomeFooter } from "@/components/shared/HomeHeaderFooter";

import { getCurrentAccount } from "@/lib/auth/session";

const MEMBER_NAVIGATION = [
  {
    label: "Tổng quan",
    href: "/thanh-vien",
    icon: "⌂",
  },
  {
    label: "Thông tin cá nhân",
    href: "/thanh-vien/thong-tin-ca-nhan",
    icon: "♙",
  },
  {
    label: "Thẻ thành viên",
    href: "/thanh-vien/the-thanh-vien",
    icon: "▤",
  },
  {
    label: "Quà tặng & vận chuyển",
    href: "/thanh-vien/van-chuyen",
    icon: "♧",
  },
  {
    label: "Lớp tiền sản",
    href: "/thanh-vien/lop-tien-san",
    icon: "♡",
  },
];

type MemberLayoutProps = {
  children: ReactNode;
};

function MemberLayoutFallback() {
  return (
    <div className="min-h-screen bg-[#FFF7FA]">
      <div className="h-[72px] animate-pulse border-b border-pink-100 bg-white" />

      <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-10">
        <div className="mb-6 space-y-3">
          <div className="h-4 w-48 animate-pulse rounded bg-pink-100" />
          <div className="h-8 w-64 animate-pulse rounded bg-pink-100" />
          <div className="h-4 w-80 max-w-full animate-pulse rounded bg-pink-50" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <div className="h-64 animate-pulse rounded-2xl border border-pink-100 bg-white" />
          <div className="min-h-[400px] animate-pulse rounded-2xl border border-pink-100 bg-white" />
        </div>
      </main>
    </div>
  );
}

async function MemberLayoutContent({ children }: MemberLayoutProps) {
  const account = await getCurrentAccount();

  if (!account || account.vai_tro !== "member") {
    redirect("/thanh-vien/dang-nhap");
  }

  const memberName = account.ho_ten || "Thành viên";
  const memberInitial = memberName.trim().charAt(0).toUpperCase() || "T";

  return (
    <div className="min-h-screen bg-[#FFF7FA]">
      <HomeHeader />

      <main className="mx-auto min-h-[650px] max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
        <div className="mb-6">
          <p className="text-sm font-medium text-[#A58B97]">
            ƯU ĐÃI MẸ BÉ / KHU VỰC THÀNH VIÊN
          </p>

          <h1 className="mt-2 text-2xl font-extrabold text-[#A91F55] sm:text-3xl">
            Xin chào, {memberName}!
          </h1>

          <p className="mt-2 text-sm text-[#8B707C]">
            Quản lý thông tin cá nhân và khám phá các quyền lợi thành viên của
            bạn.
          </p>
        </div>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm">
            <div className="border-b border-pink-100 bg-gradient-to-r from-[#FFF0F5] to-white p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#FCE1EC] text-lg font-extrabold text-[#D7407A]">
                  {memberInitial}
                </div>

                <div className="min-w-0">
                  <p className="truncate font-bold text-[#49343D]">
                    {memberName}
                  </p>

                  <p className="mt-1 text-xs font-medium text-[#D7407A]">
                    Thành viên ZMoms
                  </p>
                </div>
              </div>
            </div>

            <nav className="p-3">
              <p className="mb-2 px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-[#B99BA8]">
                Tài khoản của tôi
              </p>

              <div className="flex flex-col gap-1">
                {MEMBER_NAVIGATION.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-[#745B67] transition hover:bg-[#FFF0F5] hover:text-[#D7407A]"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#FFF0F5] text-lg text-[#D7407A]">
                      {item.icon}
                    </span>

                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            </nav>

            <div className="border-t border-pink-100 p-4">
              <Link
                href="/"
                className="flex items-center gap-2 px-2 py-2 text-sm font-medium text-[#9A7D89] transition hover:text-[#D7407A]"
              >
                <span>←</span>
                <span>Quay về trang chủ</span>
              </Link>
            </div>
          </aside>

          <section className="min-w-0 rounded-2xl border border-pink-100 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
            {children}
          </section>
        </div>
      </main>

      <HomeFooter />
    </div>
  );
}

export default function MemberLayout({ children }: MemberLayoutProps) {
  return (
    <Suspense fallback={<MemberLayoutFallback />}>
      <MemberLayoutContent>{children}</MemberLayoutContent>
    </Suspense>
  );
}
