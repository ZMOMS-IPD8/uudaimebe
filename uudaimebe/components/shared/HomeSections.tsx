import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  Heart,
  ShieldCheck,
  Sparkles,
  ShoppingBag,
  GraduationCap,
  Trophy,
  Crown,
  Headset,
  TicketPercent,
} from "lucide-react";

const MEMBERSHIP_TEMPLATE_PATH = "/mau-the-thanh-vien";
const MEMBER_REGISTER_PATH = "/thanh-vien/dang-ky";
const MEMBER_LOGIN_PATH = "/thanh-vien/dang-nhap";
const GIFT_PATH = "/san-pham";

const benefits = [
  {
    icon: GraduationCap,
    number: "01",
    title: "12 buổi workshop 1.000 ngày đầu đời",
    description: "Quyền lợi 3 - IPD8 tổ chức tại bệnh viện và online.",
    color: "bg-[#FCE7F0]",
    iconColor: "text-[#D7407A]",
  },
  {
    icon: Trophy,
    number: "02",
    title: "Rút thăm trúng thưởng hằng tháng",
    description: "3 suất mỗi tháng, quà tặng trị giá đến 5 triệu đồng.",
    color: "bg-[#FFF0E5]",
    iconColor: "text-[#D97736]",
  },
  {
    icon: Crown,
    number: "03",
    title: "Private sales của nhãn hàng",
    description: "Mẹ tham gia các đợt bán ưu đãi riêng dành cho thành viên.",
    color: "bg-[#F0EAFE]",
    iconColor: "text-[#8861C8]",
  },
  {
    icon: TicketPercent,
    number: "04",
    title: "Voucher độc quyền từ nhãn hàng",
    description:
      "Chương trình ưu đãi đặc biệt chỉ dành cho thành viên Cộng Đồng Bầu.",
    color: "bg-[#E8F5F4]",
    iconColor: "text-[#31968D]",
  },
  {
    icon: Headset,
    number: "05",
    title: "Tư vấn & hỗ trợ dùng voucher",
    description:
      "Nhân viên Cộng Đồng Bầu đồng hành và hỗ trợ mẹ khi mua sản phẩm.",
    color: "bg-[#EAF0FC]",
    iconColor: "text-[#527CC6]",
  },
];

export function HeroBanner() {
  return (
    <section className="relative bg-[#FFF1F6]">
      <div className="mx-auto max-w-[1440px] px-3 py-4 sm:px-6 sm:py-7 lg:px-10">
        <div className="relative overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-[0_12px_45px_rgba(215,64,122,0.10)] sm:rounded-[28px]">
          <Image
            src="/home-banner-2.png"
            alt="Đặc quyền Cộng Đồng Bầu dành riêng cho mẹ và bé"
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
              Khám phá thẻ thành viên
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function IntroSection() {
  return (
    <section className="bg-white px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-4 py-2 text-[11px] font-bold tracking-wider text-[#D7407A]">
          <Heart className="h-3.5 w-3.5" />
          CỘNG ĐỒNG BẦU MEMBERSHIP
        </span>

        <h1 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl lg:text-4xl">
          Đặc quyền dành riêng cho mẹ,
          <span className="text-[#D7407A]"> yêu thương dành cho bé</span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-gray-500 sm:text-base sm:leading-8">
          Cộng Đồng Bầu đồng hành cùng mẹ qua thẻ thành viên, những quyền lợi
          thiết thực, quà tặng và các chương trình ưu đãi dành cho hành trình
          chăm sóc mẹ và bé.
        </p>
      </div>
    </section>
  );
}

export function BenefitsSection() {
  return (
    <section
      id="quyen-loi"
      className="scroll-mt-24 bg-[#FFF9FB] px-4 py-14 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-pink-100 bg-white px-4 py-2 text-[11px] font-bold tracking-wider text-[#D7407A]">
            <Sparkles className="h-3.5 w-3.5" />
            ĐẶC QUYỀN THÀNH VIÊN
          </span>

          <h2 className="mt-5 text-2xl font-extrabold leading-tight text-[#42152D] sm:text-3xl lg:text-4xl">
            5 quyền lợi dành riêng cho thành viên
            <span className="text-[#D7407A]"> Cộng Đồng Bầu</span>
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
            Không chỉ là kết nối, Cộng Đồng Bầu còn mang đến những trải nghiệm,
            ưu đãi và sự đồng hành thiết thực trên hành trình làm mẹ.
          </p>
        </div>

        <div className="mt-12 flex flex-wrap justify-center gap-5 lg:gap-6">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <article
                key={benefit.number}
                className="group relative flex w-full flex-col overflow-hidden rounded-[24px] border border-pink-100/80 bg-white p-6 shadow-[0_5px_24px_rgba(80,30,55,0.04)] transition duration-300 hover:-translate-y-1 hover:border-pink-200 hover:shadow-[0_16px_35px_rgba(215,64,122,0.10)] sm:w-[calc(50%-10px)] sm:p-7 lg:w-[calc(33.333%-16px)]"
              >
                <div className="flex items-start justify-between">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-2xl ${benefit.color} transition duration-300 group-hover:scale-105`}
                  >
                    <Icon
                      className={`h-7 w-7 ${benefit.iconColor}`}
                      strokeWidth={1.8}
                    />
                  </div>

                  <span className="text-3xl font-extrabold tracking-tight text-pink-100">
                    {benefit.number}
                  </span>
                </div>

                <div className="mt-7 flex flex-1 flex-col">
                  <h3 className="text-lg font-extrabold leading-snug text-[#42152D] sm:text-xl">
                    {benefit.title}
                  </h3>

                  <div className="mt-4 h-1 w-10 rounded-full bg-[#D7407A] transition-all duration-300 group-hover:w-16" />

                  <p className="mt-4 flex-1 text-sm leading-7 text-gray-500">
                    {benefit.description}
                  </p>
                </div>

                <div className="pointer-events-none absolute -bottom-12 -right-12 h-32 w-32 rounded-full bg-pink-50/70 opacity-0 transition duration-300 group-hover:opacity-100" />
              </article>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <p className="text-sm font-medium text-gray-500">
            Cùng mẹ học hỏi, trải nghiệm và tận hưởng những đặc quyền ý nghĩa.
          </p>
        </div>
      </div>
    </section>
  );
}

export function MembershipSection() {
  return (
    <section className="bg-[#FFF5F8] px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto grid max-w-[1200px] items-center gap-9 rounded-[28px] border border-pink-100 bg-white p-6 shadow-sm sm:p-10 lg:grid-cols-[1fr_auto] lg:p-14">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-4 py-2 text-xs font-bold text-[#D7407A]">
            <ShieldCheck className="h-4 w-4" />
            THẺ THÀNH VIÊN CỘNG ĐỒNG BẦU
          </span>

          <h2 className="mt-5 text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">
            Khám phá thẻ thành viên Cộng Đồng Bầu
          </h2>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-gray-500 sm:text-base">
            Tìm hiểu các mẫu thẻ thành viên Cộng Đồng Bầu, khám phá những quyền
            lợi đi kèm và lựa chọn thẻ phù hợp với hành trình của mẹ và bé.
          </p>

          <Link
            href={MEMBERSHIP_TEMPLATE_PATH}
            className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-6 font-bold text-white shadow-lg shadow-pink-200 transition hover:bg-[#C33169]"
          >
            Xem thẻ thành viên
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

export function ProductsSection() {
  return (
    <section className="bg-white px-4 py-14 sm:px-6 sm:py-20">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-bold tracking-[0.2em] text-[#D7407A]">
            QUÀ TẶNG DÀNH CHO MẸ VÀ BÉ
          </p>

          <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">
            Những món quà thiết thực dành cho thành viên
          </h2>

          <p className="mt-3 text-sm leading-7 text-gray-500 sm:text-base">
            Khám phá các món quà dành cho mẹ và bé cùng những quyền lợi nhận quà
            theo chương trình thành viên.
          </p>
        </div>

        <Link
          href={GIFT_PATH}
          className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-[#D7407A] hover:gap-3"
        >
          Xem quà tặng
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mx-auto mt-8 max-w-[1200px]">
        <Link
          href={GIFT_PATH}
          className="group flex flex-col items-center justify-between gap-5 rounded-2xl border border-pink-100 bg-[#FFF9FB] p-6 transition hover:border-pink-200 hover:shadow-lg sm:flex-row sm:p-8"
        >
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-[#D7407A] shadow-sm">
              <ShoppingBag className="h-7 w-7" />
            </div>

            <div>
              <h3 className="font-bold text-gray-800">
                Danh mục quà tặng mẹ và bé
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Khám phá những món quà hiện có trong chương trình thành viên.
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

export function HomeCTASection() {
  return (
    <section className="relative overflow-hidden bg-[#D7407A] px-4 py-16 sm:px-6 sm:py-20">
      <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/20" />
      <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full border border-white/20" />

      <div className="relative mx-auto max-w-3xl text-center">
        <span className="inline-flex rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold tracking-widest text-white">
          CỘNG ĐỒNG BẦU MEMBERSHIP
        </span>

        <h2 className="mt-6 text-3xl font-extrabold leading-tight text-white sm:text-4xl lg:text-5xl">
          Bắt đầu hành trình nhận đặc quyền dành cho mẹ và bé
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-pink-100 sm:text-base">
          Đăng ký tài khoản để khám phá thẻ thành viên Cộng Đồng Bầu và trải
          nghiệm những quyền lợi, quà tặng dành riêng cho gia đình bạn.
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
            Xem thẻ thành viên
          </Link>
        </div>
      </div>
    </section>
  );
}
