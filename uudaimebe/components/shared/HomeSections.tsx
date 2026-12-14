import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Gift,
  TicketPercent,
  CreditCard,
  Heart,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  ChevronRight,
} from "lucide-react";

// ROUTES
const MEMBERSHIP_TEMPLATE_PATH = "/mau-the-thanh-vien";
const MEMBER_REGISTER_PATH = "/thanh-vien/dang-ky";
const MEMBER_LOGIN_PATH = "/thanh-vien/dang-nhap";

// BENEFITS DATA
const benefits = [
  {
    icon: Gift,
    title: "Quà tặng dành cho mẹ",
    description:
      "Nhận những món quà thiết thực dành cho mẹ và bé theo chương trình thành viên.",
    color: "bg-pink-50 text-[#D7407A]",
  },
  {
    icon: TicketPercent,
    title: "Voucher ưu đãi",
    description:
      "Khám phá các voucher và chương trình ưu đãi mua sắm dành riêng cho thành viên.",
    color: "bg-rose-50 text-rose-600",
  },
  {
    icon: CreditCard,
    title: "Đặc quyền trên thẻ",
    description:
      "Quản lý thẻ thành viên, theo dõi quyền lợi và lựa chọn sản phẩm được nhận.",
    color: "bg-purple-50 text-purple-600",
  },
];

// MEMBERSHIP JOURNEY DATA
const journeys = [
  {
    title: "Mẹ bầu",
    subtitle: "Đồng hành trong thai kỳ",
    description:
      "Khám phá những quyền lợi dành cho mẹ trong hành trình chuẩn bị chào đón bé yêu.",
    icon: Heart,
    href: MEMBERSHIP_TEMPLATE_PATH,
  },
  {
    title: "Mẹ bỉm",
    subtitle: "Cùng bé lớn khôn",
    description:
      "Tiếp tục hành trình chăm sóc bé với những sản phẩm và ưu đãi thiết thực.",
    icon: Sparkles,
    href: MEMBERSHIP_TEMPLATE_PATH,
  },
];

// HERO BANNER
export function HeroBanner() {
  return (
    <section className="relative bg-[#FFF1F6]">
      <div className="mx-auto max-w-[1440px] px-3 py-4 sm:px-6 sm:py-7 lg:px-10">
        <div className="relative overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-[0_12px_45px_rgba(215,64,122,0.10)] sm:rounded-[28px]">
          <Image
            src="/home-banner.png"
            alt="Đặc quyền Ưu Đãi Mẹ Bé dành riêng cho mẹ và bé"
            width={1600}
            height={900}
            priority
            sizes="(max-width: 768px) 100vw, 1400px"
            className="h-auto w-full object-cover"
          />

          <div className="absolute bottom-[5%] left-[4%] flex flex-wrap gap-2 sm:bottom-[7%] sm:left-[5%] sm:gap-3">
            <Link
              href={MEMBER_REGISTER_PATH}
              className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full bg-[#D7407A] px-3 text-[10px] font-bold text-white shadow-lg transition hover:bg-[#C33169] sm:min-h-11 sm:px-6 sm:text-sm"
            >
              Đăng ký thành viên
              <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>

            <Link
              href={MEMBERSHIP_TEMPLATE_PATH}
              className="inline-flex min-h-9 items-center justify-center rounded-full border border-[#D7407A] bg-white/90 px-3 text-[10px] font-bold text-[#D7407A] backdrop-blur transition hover:bg-pink-50 sm:min-h-11 sm:px-6 sm:text-sm"
            >
              Khám phá mẫu thẻ
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// INTRO
export function IntroSection() {
  return (
    <section className="bg-white px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-4 py-2 text-[11px] font-bold tracking-wider text-[#D7407A]">
          <Heart className="h-3.5 w-3.5" />
          ƯU ĐÃI MẸ BÉ MEMBERSHIP
        </span>

        <h1 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
          Đặc quyền dành riêng cho mẹ,
          <span className="text-[#D7407A]"> yêu thương dành cho bé</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-gray-500 sm:text-base sm:leading-8">
          Ưu Đãi Mẹ Bé đồng hành cùng mẹ qua những gói thẻ thành viên, quyền lợi
          thiết thực, quà tặng và các chương trình ưu đãi dành cho hành trình
          chăm sóc mẹ và bé.
        </p>
      </div>
    </section>
  );
}

// BENEFITS
export function BenefitsSection() {
  return (
    <section
      id="quyen-loi"
      className="scroll-mt-24 bg-[#FFF9FB] px-4 py-14 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-[#D7407A]">
            ĐẶC QUYỀN THÀNH VIÊN
          </p>

          <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl lg:text-4xl">
            Những quyền lợi dành cho mẹ và bé
          </h2>

          <p className="mt-4 text-sm leading-7 text-gray-500 sm:text-base">
            Mỗi quyền lợi là một món quà nhỏ giúp hành trình chăm sóc và nuôi
            dưỡng bé thêm trọn vẹn.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.title}
                className="group rounded-2xl border border-pink-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-pink-100/70 sm:p-7"
              >
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl ${benefit.color}`}
                >
                  <Icon className="h-7 w-7" />
                </div>

                <p className="mt-6 text-xs font-bold tracking-widest text-[#D7407A]">
                  {String(index + 1).padStart(2, "0")}
                </p>

                <h3 className="mt-2 text-lg font-bold text-gray-800">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-500">
                  {benefit.description}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// MEMBERSHIP JOURNEY
export function MembershipJourneySection() {
  return (
    <section className="bg-white px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-[1200px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold tracking-[0.2em] text-[#D7407A]">
            HÀNH TRÌNH CỦA MẸ
          </p>

          <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl lg:text-4xl">
            Mỗi giai đoạn, một sự đồng hành
          </h2>

          <p className="mt-4 text-sm leading-7 text-gray-500 sm:text-base">
            Những quyền lợi được thiết kế để đồng hành cùng mẹ trong từng giai
            đoạn chăm sóc và nuôi dưỡng bé.
          </p>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {journeys.map((journey, index) => {
            const Icon = journey.icon;

            return (
              <article
                key={journey.title}
                className="relative overflow-hidden rounded-[26px] border border-pink-100 bg-gradient-to-br from-[#FFF2F7] to-white p-7 sm:p-9"
              >
                <div className="absolute -right-12 -top-12 h-44 w-44 rounded-full bg-pink-100/70" />

                <div className="relative">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#D7407A] shadow-sm">
                    <Icon className="h-7 w-7" />
                  </div>

                  <p className="mt-7 text-xs font-bold tracking-widest text-[#D7407A]">
                    {index === 0 ? "MOM TO BE" : "MOM & BABY"}
                  </p>

                  <h3 className="mt-2 text-2xl font-extrabold">
                    {journey.title}
                  </h3>

                  <p className="mt-2 font-semibold text-[#D7407A]">
                    {journey.subtitle}
                  </p>

                  <p className="mt-4 max-w-md text-sm leading-7 text-gray-500">
                    {journey.description}
                  </p>

                  <Link
                    href={journey.href}
                    className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#D7407A] transition hover:gap-3"
                  >
                    Khám phá mẫu thẻ thành viên
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// MEMBERSHIP
export function MembershipSection() {
  return (
    <section className="bg-[#FFF5F8] px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto grid max-w-[1200px] items-center gap-9 rounded-[28px] border border-pink-100 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[1fr_auto] lg:p-14">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-4 py-2 text-xs font-bold text-[#D7407A]">
            <ShieldCheck className="h-4 w-4" />
            THẺ THÀNH VIÊN ƯU ĐÃI MẸ BÉ
          </span>

          <h2 className="mt-5 text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">
            Khám phá mẫu thẻ phù hợp với mẹ
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-500 sm:text-base">
            Tìm hiểu các mẫu thẻ thành viên, quyền lợi đi kèm và lựa chọn mẫu
            thẻ phù hợp với nhu cầu của mẹ và bé.
          </p>

          <Link
            href={MEMBERSHIP_TEMPLATE_PATH}
            className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-6 font-bold text-white shadow-lg shadow-pink-200 transition hover:bg-[#C33169]"
          >
            Xem các mẫu thẻ
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="hidden h-36 w-36 items-center justify-center rounded-full bg-pink-50 text-[#D7407A] lg:flex">
          <CreditCard className="h-20 w-20 stroke-[1.2]" />
        </div>
      </div>
    </section>
  );
}

// PRODUCTS
export function ProductsSection() {
  return (
    <section className="bg-white px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#D7407A]">
            SẢN PHẨM DÀNH CHO MẸ VÀ BÉ
          </p>

          <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">
            Những món quà thiết thực
          </h2>

          <p className="mt-3 text-sm leading-7 text-gray-500 sm:text-base">
            Khám phá danh mục sản phẩm và những quyền lợi sản phẩm dành cho
            thành viên.
          </p>
        </div>

        <Link
          href="/san-pham"
          className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#D7407A] hover:gap-3"
        >
          Xem sản phẩm
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mx-auto mt-8 max-w-[1200px]">
        <Link
          href="/san-pham"
          className="group flex flex-col items-center justify-between gap-5 rounded-2xl border border-pink-100 bg-[#FFF9FB] p-6 transition hover:border-pink-200 hover:shadow-lg sm:flex-row sm:p-8"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-[#D7407A] shadow-sm">
              <ShoppingBag className="h-7 w-7" />
            </div>

            <div>
              <h3 className="font-bold text-gray-800">
                Danh mục sản phẩm mẹ và bé
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Tìm hiểu các sản phẩm hiện có trong hệ thống.
              </p>
            </div>
          </div>

          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-[#D7407A] transition group-hover:bg-[#D7407A] group-hover:text-white">
            <ArrowRight className="h-5 w-5" />
          </span>
        </Link>
      </div>
    </section>
  );
}

// CTA
export function HomeCTASection() {
  return (
    <section className="relative overflow-hidden bg-[#D7407A] px-4 py-16 sm:px-6 sm:py-20">
      <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/20" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full border border-white/20" />

      <div className="relative mx-auto max-w-3xl text-center">
        <span className="inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold tracking-widest text-white">
          ƯU ĐÃI MẸ BÉ MEMBERSHIP
        </span>

        <h2 className="mt-6 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
          Bắt đầu hành trình nhận đặc quyền dành cho mẹ và bé
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-pink-100 sm:text-base">
          Đăng ký tài khoản để khám phá các mẫu thẻ thành viên và trải nghiệm
          những quyền lợi dành riêng cho gia đình bạn.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href={MEMBER_REGISTER_PATH}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-7 font-bold text-[#D7407A] shadow-lg transition hover:bg-pink-50"
          >
            Đăng ký thành viên
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href={MEMBER_LOGIN_PATH}
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/50 px-7 font-semibold text-white transition hover:bg-white/10"
          >
            Đăng nhập
          </Link>

          <Link
            href={MEMBERSHIP_TEMPLATE_PATH}
            className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/50 px-7 font-semibold text-white transition hover:bg-white/10"
          >
            Xem mẫu thẻ thành viên
          </Link>
        </div>
      </div>
    </section>
  );
}
