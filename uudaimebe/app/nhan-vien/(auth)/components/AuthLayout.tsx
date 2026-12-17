import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f5f7fb] px-4 py-10">
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-pink-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[450px] w-[450px] rounded-full bg-blue-100/70 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-[0_25px_80px_rgba(15,35,75,0.12)] lg:grid-cols-2">
        <section className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#102b55] p-12 text-white lg:flex">
          <div className="absolute -right-24 -top-20 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -right-12 -top-8 h-56 w-56 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-[#ec068d]/20 blur-2xl" />

          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-xl font-black text-[#102b55]">
                C
              </div>
              <div>
                <p className="text-xl font-bold tracking-wide">CỘNG ĐỒNG BẦU</p>
                <p className="text-xs tracking-[0.2em] text-blue-200">
                  KẾT NỐI & ĐỒNG HÀNH
                </p>
              </div>
            </div>
          </div>

          <div className="relative max-w-md">
            <div className="mb-6 inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider text-pink-200">
              KHÔNG GIAN LÀM VIỆC
            </div>

            <h1 className="text-4xl font-bold leading-tight">
              Đồng hành cùng mẹ,
              <span className="mt-2 block text-pink-300">
                chăm sóc từng hành trình.
              </span>
            </h1>

            <p className="mt-6 text-sm leading-7 text-blue-100/80">
              Hệ thống quản lý và vận hành dành cho đội ngũ Cộng Đồng Bầu. Kết
              nối thông tin, hỗ trợ thành viên và quản lý các hoạt động chăm sóc
              mẹ và bé.
            </p>
          </div>

          <div className="relative flex items-center justify-between border-t border-white/15 pt-6 text-xs text-blue-200/70">
            <span>Hệ thống quản lý Cộng Đồng Bầu</span>
            <span>© 2026</span>
          </div>
        </section>

        <section className="flex min-h-[620px] items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md">{children}</div>
        </section>
      </div>
    </main>
  );
}
