import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentAccount } from "@/lib/auth/session";

const MEMBER_REGISTER_PATH = "/thanh-vien/dang-ky";
const MEMBER_LOGIN_PATH = "/thanh-vien/dang-nhap";
const MEMBER_DASHBOARD_PATH = "/thanh-vien";

const navigationLinks = [
  { href: "/", label: "Trang chủ" },
  { href: "/#quyen-loi", label: "Quyền lợi" },
  {
    href: "/mau-the-thanh-vien",
    label: "Thẻ thành viên Cộng Đồng Bầu",
  },
  { href: "/san-pham", label: "Quà tặng" },
  { href: "/doi-tac", label: "Đối tác" },
  { href: "/lop-hoc", label: "Lớp học" },
  { href: "/lien-he", label: "Liên hệ" },
];

async function HomeHeaderContent() {
  const account = await getCurrentAccount();
  const isLoggedIn = account?.vai_tro === "member";
  const memberName = isLoggedIn ? account.ho_ten || "Thành viên" : "";
  const memberInitial = memberName.trim().charAt(0).toUpperCase() || "T";

  return (
    <header className="sticky top-0 z-50 border-b border-pink-100/80 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="relative h-11 w-11 overflow-hidden rounded-xl">
            <Image
              src="/logo-cdb.png"
              alt="Logo Cộng Đồng Bầu"
              fill
              sizes="44px"
              className="object-contain"
            />
          </div>

          <div className="leading-tight">
            <p className="text-base font-extrabold tracking-tight text-[#D7407A] sm:text-lg">
              ƯU ĐÃI MẸ BÉ
            </p>
            <p className="mt-1 text-[10px] text-gray-500 sm:text-[11px]">
              Đặc quyền dành riêng cho mẹ và bé
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-5 text-sm font-semibold text-gray-600 xl:flex">
          {navigationLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap transition hover:text-[#D7407A]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-3 sm:flex">
          {isLoggedIn ? (
            <Link
              href={MEMBER_DASHBOARD_PATH}
              className="flex max-w-[220px] items-center gap-2 rounded-full border border-pink-100 px-3 py-2 transition hover:bg-pink-50"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pink-100 text-sm font-bold text-[#D7407A]">
                {memberInitial}
              </span>

              <span className="max-w-[150px] truncate text-sm font-semibold text-[#D7407A]">
                {memberName}
              </span>
            </Link>
          ) : (
            <>
              <Link
                href={MEMBER_LOGIN_PATH}
                className="rounded-full px-4 py-2.5 text-sm font-semibold text-[#D7407A] transition hover:bg-pink-50"
              >
                Đăng nhập
              </Link>

              <Link
                href={MEMBER_REGISTER_PATH}
                className="rounded-full bg-[#D7407A] px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-pink-200 transition hover:bg-[#C33169]"
              >
                Tham gia ngay
              </Link>
            </>
          )}
        </div>

        <details className="relative sm:hidden">
          <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl border border-pink-100 text-[#D7407A]">
            <span className="text-xl">☰</span>
          </summary>

          <div className="absolute right-0 top-12 z-50 max-h-[80vh] w-72 overflow-y-auto rounded-2xl border border-pink-100 bg-white p-3 shadow-xl">
            <nav className="flex flex-col text-sm font-medium">
              {navigationLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg px-4 py-3 transition hover:bg-pink-50 hover:text-[#D7407A]"
                >
                  {item.label}
                </Link>
              ))}

              <div className="my-2 border-t border-pink-100" />

              {isLoggedIn ? (
                <Link
                  href={MEMBER_DASHBOARD_PATH}
                  className="flex items-center gap-3 rounded-xl bg-pink-50 px-4 py-3 font-semibold text-[#D7407A]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold">
                    {memberInitial}
                  </span>

                  <span className="min-w-0">
                    <span className="block text-xs font-normal text-gray-500">
                      Xin chào,
                    </span>
                    <span className="block truncate">{memberName}</span>
                  </span>
                </Link>
              ) : (
                <>
                  <Link
                    href={MEMBER_LOGIN_PATH}
                    className="rounded-lg px-4 py-3 font-semibold text-[#D7407A] transition hover:bg-pink-50"
                  >
                    Đăng nhập
                  </Link>

                  <Link
                    href={MEMBER_REGISTER_PATH}
                    className="rounded-xl bg-[#D7407A] px-4 py-3 text-center font-semibold text-white transition hover:bg-[#C33169]"
                  >
                    Đăng ký thành viên
                  </Link>
                </>
              )}
            </nav>
          </div>
        </details>
      </div>
    </header>
  );
}

export function HomeHeader() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-50 border-b border-pink-100/80 bg-white/95 backdrop-blur-xl">
          <div className="mx-auto flex min-h-[72px] max-w-[1440px] items-center px-4 sm:px-6 lg:px-10">
            <div className="h-10 w-10 animate-pulse rounded-xl bg-pink-100" />
            <div className="ml-3 space-y-2">
              <div className="h-4 w-28 animate-pulse rounded bg-pink-100" />
              <div className="h-3 w-36 animate-pulse rounded bg-pink-50" />
            </div>
          </div>
        </header>
      }
    >
      <HomeHeaderContent />
    </Suspense>
  );
}

export function HomeFooter() {
  return (
    <footer className="bg-[#29212A] px-4 py-10 text-white sm:px-6">
      <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-8 md:flex-row">
        <div className="max-w-sm">
          <Link href="/" className="flex items-center gap-3">
            <div className="relative h-12 w-12 overflow-hidden rounded-xl bg-white p-1">
              <Image
                src="/logo-CDB.png"
                alt="Cộng Đồng Bầu"
                fill
                sizes="48px"
                className="object-contain"
              />
            </div>

            <div>
              <p className="font-extrabold tracking-wide">ƯU ĐÃI MẸ BÉ</p>
              <p className="mt-1 text-xs text-pink-200">
                Đặc quyền dành riêng cho mẹ và bé
              </p>
            </div>
          </Link>

          <p className="mt-5 text-sm leading-7 text-gray-400">
            Đồng hành cùng mẹ trên hành trình chăm sóc và nuôi dưỡng bé khỏe
            mạnh, hạnh phúc.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-x-10 gap-y-8 text-sm sm:grid-cols-3">
          <div>
            <p className="font-bold text-white">Khám phá</p>
            <div className="mt-4 flex flex-col gap-3 text-gray-400">
              {navigationLinks.slice(0, 4).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="transition hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="font-bold text-white">Chương trình</p>
            <div className="mt-4 flex flex-col gap-3 text-gray-400">
              {navigationLinks.slice(4, 7).map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="transition hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <p className="font-bold text-white">Tài khoản & hỗ trợ</p>
            <div className="mt-4 flex flex-col gap-3 text-gray-400">
              <Link
                href={MEMBER_REGISTER_PATH}
                className="transition hover:text-white"
              >
                Đăng ký thành viên
              </Link>

              <Link
                href={MEMBER_LOGIN_PATH}
                className="transition hover:text-white"
              >
                Đăng nhập
              </Link>

              <Link href="/lien-he" className="transition hover:text-white">
                Liên hệ
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
