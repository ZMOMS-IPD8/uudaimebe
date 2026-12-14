import Image from "next/image";
import Link from "next/link";

const MEMBERSHIP_TEMPLATE_PATH = "/mau-the-thanh-vien";
const MEMBER_REGISTER_PATH = "/thanh-vien/dang-ky";
const MEMBER_LOGIN_PATH = "/thanh-vien/dang-nhap";

export function HomeHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-pink-100/80 bg-white/95 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* LOGO */}
        <Link href="/" className="flex shrink-0 items-center gap-2.5">
          <div className="relative h-11 w-11 overflow-hidden rounded-xl">
            <Image
              src="/logo-CDB.png"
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

        {/* DESKTOP NAVIGATION */}
        <nav className="hidden items-center gap-7 text-sm font-semibold text-gray-600 lg:flex">
          <Link href="/" className="text-[#D7407A]">
            Trang chủ
          </Link>

          <Link href="/#quyen-loi" className="transition hover:text-[#D7407A]">
            Quyền lợi
          </Link>

          <Link
            href={MEMBERSHIP_TEMPLATE_PATH}
            className="transition hover:text-[#D7407A]"
          >
            Mẫu thẻ thành viên
          </Link>

          <Link href="/san-pham" className="transition hover:text-[#D7407A]">
            Sản phẩm
          </Link>

          <Link href="/lien-he" className="transition hover:text-[#D7407A]">
            Liên hệ
          </Link>
        </nav>

        {/* DESKTOP ACTIONS */}
        <div className="hidden items-center gap-3 sm:flex">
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
        </div>

        {/* MOBILE MENU */}
        <details className="relative sm:hidden">
          <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-xl border border-pink-100 text-[#D7407A]">
            <span className="text-xl">☰</span>
          </summary>

          <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl border border-pink-100 bg-white p-3 shadow-xl">
            <nav className="flex flex-col text-sm font-medium">
              <Link href="/" className="rounded-lg px-4 py-3 hover:bg-pink-50">
                Trang chủ
              </Link>

              <Link
                href="/#quyen-loi"
                className="rounded-lg px-4 py-3 hover:bg-pink-50"
              >
                Quyền lợi
              </Link>

              <Link
                href={MEMBERSHIP_TEMPLATE_PATH}
                className="rounded-lg px-4 py-3 hover:bg-pink-50"
              >
                Mẫu thẻ thành viên
              </Link>

              <Link
                href="/san-pham"
                className="rounded-lg px-4 py-3 hover:bg-pink-50"
              >
                Sản phẩm
              </Link>

              <Link
                href="/lien-he"
                className="rounded-lg px-4 py-3 hover:bg-pink-50"
              >
                Liên hệ
              </Link>

              <div className="my-2 border-t border-pink-100" />

              <Link
                href={MEMBER_LOGIN_PATH}
                className="rounded-lg px-4 py-3 font-semibold text-[#D7407A] hover:bg-pink-50"
              >
                Đăng nhập
              </Link>

              <Link
                href={MEMBER_REGISTER_PATH}
                className="rounded-xl bg-[#D7407A] px-4 py-3 text-center font-semibold text-white transition hover:bg-[#C33169]"
              >
                Đăng ký thành viên
              </Link>
            </nav>
          </div>
        </details>
      </div>
    </header>
  );
}

export function HomeFooter() {
  return (
    <footer className="bg-[#29212A] px-4 py-10 text-white sm:px-6">
      <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-8 md:flex-row">
        {/* BRAND */}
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

        {/* FOOTER LINKS */}
        <div className="grid grid-cols-2 gap-x-12 gap-y-7 text-sm sm:grid-cols-3">
          {/* DISCOVER */}
          <div>
            <p className="font-bold text-white">Khám phá</p>

            <div className="mt-4 flex flex-col gap-3 text-gray-400">
              <Link href="/" className="transition hover:text-white">
                Trang chủ
              </Link>

              <Link
                href={MEMBERSHIP_TEMPLATE_PATH}
                className="transition hover:text-white"
              >
                Mẫu thẻ thành viên
              </Link>

              <Link href="/san-pham" className="transition hover:text-white">
                Sản phẩm
              </Link>
            </div>
          </div>

          {/* ACCOUNT */}
          <div>
            <p className="font-bold text-white">Tài khoản</p>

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
            </div>
          </div>

          {/* SUPPORT */}
          <div>
            <p className="font-bold text-white">Hỗ trợ</p>

            <div className="mt-4 flex flex-col gap-3 text-gray-400">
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
