import Image from "next/image";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background-secondary px-4 py-8 sm:py-10">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-primary-light/80 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[450px] w-[450px] rounded-full bg-blue-100/70 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-[0_25px_80px_rgba(20,20,40,0.10)] lg:grid-cols-2">
        {/* Branding */}
        <section className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#292027] p-10 text-white lg:flex xl:p-12">
          {/* Decorative elements */}
          <div className="pointer-events-none absolute -right-24 -top-20 h-80 w-80 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -right-12 -top-8 h-56 w-56 rounded-full border border-white/10" />
          <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-primary/20 blur-2xl" />

          {/* Brand */}
          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white p-2 shadow-sm">
                <Image
                  src="/logo-cdb.png"
                  alt="Logo Cộng Đồng Bầu"
                  width={48}
                  height={48}
                  priority
                  className="h-full w-full object-contain"
                />
              </div>

              <div>
                <p className="text-xl font-bold tracking-wide text-white">
                  CỘNG ĐỒNG BẦU
                </p>

                <p className="mt-1 text-xs tracking-[0.16em] text-pink-200">
                  KẾT NỐI & ĐỒNG HÀNH
                </p>
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="relative max-w-md">
            <div className="mb-6 inline-flex rounded-full border border-primary/30 bg-primary/15 px-4 py-2 text-xs font-semibold tracking-wider text-pink-200">
              CHƯƠNG TRÌNH ƯU ĐÃI MẸ BÉ
            </div>

            <h1 className="text-4xl font-bold leading-tight tracking-tight text-white">
              Đồng hành cùng mẹ,
              <span className="mt-2 block text-[#f58ab1]">
                trọn vẹn hành trình yêu thương.
              </span>
            </h1>

            <p className="mt-6 text-sm leading-7 text-white/70">
              Ưu Đãi Mẹ Bé là chương trình dành cho cộng đồng Cộng Đồng Bầu,
              mang đến những quyền lợi, ưu đãi và quà tặng thiết thực, đồng hành
              cùng mẹ trong hành trình chăm sóc và nuôi dưỡng bé.
            </p>
          </div>

          {/* Footer */}
          <div className="relative flex items-center justify-between border-t border-white/15 pt-6 text-xs text-white/50">
            <span>Chương trình Ưu Đãi Mẹ Bé</span>
            <span>© 2026</span>
          </div>
        </section>

        {/* Form */}
        <section className="flex min-h-[580px] items-center justify-center px-6 py-10 sm:px-12 lg:min-h-[620px]">
          <div className="w-full max-w-md">{children}</div>
        </section>
      </div>
    </main>
  );
}
