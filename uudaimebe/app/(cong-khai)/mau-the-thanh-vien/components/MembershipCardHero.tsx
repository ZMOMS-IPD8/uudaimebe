import Image from "next/image";
import { CheckCircle2, Gift, Heart } from "lucide-react";

const highlights = [
  {
    icon: CheckCircle2,
    label: "Đặc quyền dành riêng cho thành viên",
  },
  {
    icon: Gift,
    label: "Quà tặng và quyền lợi thiết thực",
  },
  {
    icon: Heart,
    label: "Đồng hành cùng mẹ và bé",
  },
];

export default function MembershipCardHero() {
  return (
    <section className="relative isolate w-full overflow-hidden border-b border-pink-100 bg-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[520px] w-[520px] rounded-full bg-pink-100/60 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 -left-40 -z-10 h-[480px] w-[480px] rounded-full bg-rose-100/50 blur-3xl"
      />

      <div className="container-app relative">
        <div className="grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:py-20 xl:gap-16">
          <div className="flex min-w-0 flex-col items-start text-left">
            <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-pink-50 px-4 py-2 text-[10px] font-bold tracking-[0.16em] text-[#D7407A] sm:text-xs sm:tracking-widest">
              <Heart size={14} aria-hidden="true" />
              CỘNG ĐỒNG BẦU
            </span>

            <h1 className="mt-6 text-[32px] font-extrabold leading-[1.2] tracking-tight text-[#28202A] sm:text-4xl lg:mt-7 lg:text-5xl xl:text-[56px]">
              Thẻ thành viên
              <span className="mt-2 block text-[#D7407A]">Cộng Đồng Bầu</span>
            </h1>

            <p className="mt-5 max-w-xl text-lg font-bold leading-snug text-[#28202A] sm:text-xl lg:text-2xl">
              Đặc quyền dành riêng cho mẹ và bé
            </p>

            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-500 sm:text-base">
              Tham gia Cộng Đồng Bầu để kết nối, chia sẻ hành trình làm mẹ và
              khám phá những chương trình ưu đãi, quà tặng cùng quyền lợi thiết
              thực dành riêng cho mẹ và bé.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[560px]">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl">
              <Image
                src="/membership-hero-banner.png"
                alt="Banner giới thiệu thẻ thành viên Cộng Đồng Bầu"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-pink-100 py-6 sm:py-7">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-5 lg:gap-8">
            {highlights.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex min-w-0 items-center gap-3 rounded-xl border border-pink-100/80 bg-white/80 px-4 py-3 sm:border-0 sm:bg-transparent sm:px-2 sm:py-2"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-pink-50">
                  <Icon
                    size={19}
                    className="text-[#D7407A]"
                    aria-hidden="true"
                  />
                </span>

                <span className="text-sm font-semibold leading-5 text-slate-600">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
