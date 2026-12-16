import Link from "next/link";
import {
  ArrowRight,
  Gift,
  TicketPercent,
  Megaphone,
  Presentation,
  Store,
  MonitorPlay,
  Users,
  Target,
  TrendingUp,
  HeartHandshake,
  ClipboardCheck,
  MessageCircle,
  CheckCircle2,
  Sparkles,
  Handshake,
} from "lucide-react";

const services = [
  {
    number: "01",
    icon: Gift,
    title: "Trải nghiệm sản phẩm",
    description:
      "Đưa sản phẩm đến tận tay mẹ thông qua các chương trình quà tặng, sampling và trải nghiệm thực tế.",
    details: [
      "Tặng sản phẩm trong gói quà thành viên",
      "Tổ chức hoạt động dùng thử sản phẩm",
      "Tiếp cận mẹ theo từng giai đoạn thai kỳ và độ tuổi của bé",
    ],
  },
  {
    number: "02",
    icon: TicketPercent,
    title: "Voucher & ưu đãi thương hiệu",
    description:
      "Kết nối thương hiệu với khách hàng có nhu cầu thông qua các chương trình ưu đãi dành riêng cho mẹ và bé.",
    details: [
      "Phát hành voucher độc quyền",
      "Triển khai chương trình ưu đãi theo chiến dịch",
      "Hỗ trợ tư vấn và hướng dẫn mẹ sử dụng voucher",
    ],
  },
  {
    number: "03",
    icon: Megaphone,
    title: "Truyền thông thương hiệu",
    description:
      "Gia tăng nhận diện thương hiệu thông qua hệ sinh thái truyền thông của Cộng Đồng Bầu.",
    details: [
      "Giới thiệu thương hiệu trên website",
      "Truyền thông trên Fanpage và Zalo",
      "Đăng tải nội dung, hình ảnh và video thương hiệu",
    ],
  },
  {
    number: "04",
    icon: Presentation,
    title: "Workshop & hội thảo",
    description:
      "Đồng hành cùng các hoạt động giáo dục, chia sẻ kiến thức và chăm sóc sức khỏe mẹ và bé.",
    details: [
      "Tài trợ quà tặng cho người tham dự",
      "Đồng hành cùng các buổi workshop",
      "Giới thiệu sản phẩm trong hoạt động trải nghiệm",
    ],
  },
  {
    number: "05",
    icon: Store,
    title: "Booth & trưng bày sản phẩm",
    description:
      "Tạo cơ hội để thương hiệu hiện diện trực tiếp và tương tác với khách hàng tại các sự kiện.",
    details: [
      "Đặt booth giới thiệu sản phẩm",
      "Trưng bày sản phẩm và nhận diện thương hiệu",
      "Tổ chức hoạt động tương tác tại sự kiện",
    ],
  },
  {
    number: "06",
    icon: MonitorPlay,
    title: "Hiện diện đa điểm chạm",
    description:
      "Kết hợp các kênh trực tuyến và hoạt động trực tiếp để tăng cơ hội tiếp cận khách hàng.",
    details: [
      "Hiện diện trên website Cộng Đồng Bầu",
      "Kết nối truyền thông trực tuyến và sự kiện",
      "Phối hợp triển khai chiến dịch theo nhu cầu",
    ],
  },
];

const advantages = [
  {
    icon: Target,
    title: "Tiếp cận đúng khách hàng",
    description:
      "Kết nối với nhóm mẹ bầu và mẹ có con nhỏ theo giai đoạn, nhu cầu và hành trình chăm sóc bé.",
  },
  {
    icon: TrendingUp,
    title: "Gia tăng nhận diện thương hiệu",
    description:
      "Mở rộng sự hiện diện trên website, kênh truyền thông và các hoạt động cộng đồng.",
  },
  {
    icon: HeartHandshake,
    title: "Thúc đẩy trải nghiệm và mua hàng",
    description:
      "Tạo cơ hội để khách hàng trải nghiệm sản phẩm, tiếp cận ưu đãi và tìm hiểu thương hiệu.",
  },
];

const cooperationSteps = [
  {
    number: "01",
    title: "Kết nối hợp tác",
    description: "Đối tác gửi thông tin thương hiệu và nhu cầu hợp tác.",
  },
  {
    number: "02",
    title: "Tư vấn giải pháp",
    description:
      "Cộng Đồng Bầu tìm hiểu mục tiêu và đề xuất hình thức phù hợp.",
  },
  {
    number: "03",
    title: "Thống nhất kế hoạch",
    description:
      "Hai bên thống nhất phạm vi, quyền lợi và kế hoạch triển khai.",
  },
  {
    number: "04",
    title: "Triển khai đồng hành",
    description: "Phối hợp thực hiện hoạt động và đánh giá kết quả.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <span className="inline-flex items-center gap-2 rounded-full border border-pink-100 bg-white px-4 py-2 text-[11px] font-bold tracking-wider text-[#D7407A]">
        <Sparkles className="h-3.5 w-3.5" />
        {eyebrow}
      </span>

      <h2 className="mt-5 text-2xl font-extrabold leading-tight text-[#42152D] sm:text-3xl lg:text-4xl">
        {title}
      </h2>

      <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
        {description}
      </p>
    </div>
  );
}

export default function PartnerPage() {
  return (
    <main>
      <section className="relative overflow-hidden bg-[#FFF1F6] px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
        <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-pink-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/80 blur-3xl" />

        <div className="relative mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/80 px-4 py-2 text-xs font-bold tracking-wider text-[#D7407A]">
              <Handshake className="h-4 w-4" />
              PARTNER WITH CỘNG ĐỒNG BẦU
            </span>

            <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-[#42152D] sm:text-4xl lg:text-5xl">
              Cùng thương hiệu
              <span className="text-[#D7407A]"> kết nối và đồng hành </span>
              với mẹ và bé
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
              Cộng Đồng Bầu mang đến cơ hội hợp tác dành cho các nhãn hàng,
              doanh nghiệp và đơn vị hoạt động trong lĩnh vực mẹ và bé thông qua
              trải nghiệm sản phẩm, ưu đãi thương hiệu, truyền thông và các hoạt
              động cộng đồng.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/lien-he"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-6 font-bold text-white shadow-lg shadow-pink-200 transition hover:bg-[#C33169]"
              >
                Đăng ký hợp tác
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="#giai-phap"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-pink-200 bg-white px-6 font-bold text-[#D7407A] transition hover:bg-pink-50"
              >
                Khám phá giải pháp
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[390px]">
            <div className="rounded-[32px] border border-pink-100 bg-white p-5 shadow-[0_20px_60px_rgba(80,30,55,0.10)] sm:p-7">
              <div className="flex items-center justify-between">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-[#D7407A]">
                  <HeartHandshake className="h-7 w-7" />
                </div>
                <span className="text-sm font-extrabold tracking-widest text-pink-200">
                  CỘNG ĐỒNG BẦU
                </span>
              </div>

              <h3 className="mt-7 text-xl font-extrabold text-[#42152D]">
                Hệ sinh thái kết nối mẹ và bé
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Nhiều hình thức hợp tác, linh hoạt theo mục tiêu của từng thương
                hiệu.
              </p>

              <div className="mt-6 space-y-3">
                {[
                  "Trải nghiệm sản phẩm",
                  "Voucher & ưu đãi",
                  "Truyền thông thương hiệu",
                  "Workshop & sự kiện",
                ].map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 rounded-xl bg-[#FFF7FA] px-4 py-3"
                  >
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-[#D7407A]" />
                    <span className="text-sm font-semibold text-[#42152D]">
                      {item}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-6 rounded-2xl bg-[#D7407A] p-4 text-white">
                <p className="text-xs font-semibold tracking-wider text-pink-100">
                  CÙNG KIẾN TẠO GIÁ TRỊ
                </p>
                <p className="mt-1 text-lg font-extrabold">
                  Thương hiệu – Mẹ – Bé
                </p>
              </div>
            </div>

            <div className="absolute -right-3 -top-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#D7407A] shadow-lg sm:-right-5">
              <Sparkles className="h-7 w-7" />
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-[1200px]">
          <SectionHeading
            eyebrow="CƠ HỘI HỢP TÁC"
            title="Kết nối thương hiệu với hành trình chăm sóc mẹ và bé"
            description="Cộng Đồng Bầu tạo cầu nối giữa thương hiệu và cộng đồng mẹ bầu, mẹ có con nhỏ thông qua những hoạt động thiết thực và trải nghiệm gần gũi."
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-3">
            {advantages.map((item, index) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
                  className="rounded-[24px] border border-pink-100 bg-white p-6 shadow-[0_5px_24px_rgba(80,30,55,0.04)] transition hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(215,64,122,0.10)] sm:p-7"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-[#D7407A]">
                      <Icon className="h-7 w-7" strokeWidth={1.8} />
                    </div>
                    <span className="text-3xl font-extrabold text-pink-100">
                      0{index + 1}
                    </span>
                  </div>

                  <h3 className="mt-7 text-lg font-extrabold text-[#42152D]">
                    {item.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-gray-500">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section
        id="giai-phap"
        className="scroll-mt-24 bg-[#FFF9FB] px-4 py-14 sm:px-6 sm:py-20"
      >
        <div className="mx-auto max-w-[1200px]">
          <SectionHeading
            eyebrow="GIẢI PHÁP DÀNH CHO ĐỐI TÁC"
            title="Các hình thức hợp tác cùng Cộng Đồng Bầu"
            description="Lựa chọn một hoặc kết hợp nhiều hình thức triển khai để phù hợp với mục tiêu truyền thông, trải nghiệm sản phẩm và kinh doanh của thương hiệu."
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const Icon = service.icon;

              return (
                <article
                  key={service.number}
                  className="group flex flex-col rounded-[24px] border border-pink-100/80 bg-white p-6 shadow-[0_5px_24px_rgba(80,30,55,0.04)] transition duration-300 hover:-translate-y-1 hover:border-pink-200 hover:shadow-[0_16px_35px_rgba(215,64,122,0.10)] sm:p-7"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-[#D7407A] transition group-hover:scale-105">
                      <Icon className="h-7 w-7" strokeWidth={1.8} />
                    </div>
                    <span className="text-3xl font-extrabold text-pink-100">
                      {service.number}
                    </span>
                  </div>

                  <h3 className="mt-6 text-lg font-extrabold text-[#42152D]">
                    {service.title}
                  </h3>

                  <p className="mt-3 min-h-[84px] text-sm leading-7 text-gray-500">
                    {service.description}
                  </p>

                  <div className="my-5 h-px bg-pink-100" />

                  <ul className="space-y-3">
                    {service.details.map((detail) => (
                      <li
                        key={detail}
                        className="flex items-start gap-2.5 text-sm leading-6 text-gray-600"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#D7407A]" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-[1200px]">
          <div className="grid items-center gap-10 lg:grid-cols-[0.85fr_1.15fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-pink-50 px-4 py-2 text-[11px] font-bold tracking-wider text-[#D7407A]">
                <Users className="h-4 w-4" />
                QUYỀN LỢI ĐỐI TÁC
              </span>

              <h2 className="mt-5 text-2xl font-extrabold leading-tight text-[#42152D] sm:text-3xl lg:text-4xl">
                Giá trị thiết thực cho mỗi lần hợp tác
              </h2>

              <p className="mt-4 text-sm leading-7 text-gray-500 sm:text-base">
                Mỗi hoạt động hợp tác được định hướng theo mục tiêu riêng của
                thương hiệu, từ tăng nhận diện đến tạo trải nghiệm và thúc đẩy
                hành vi mua hàng.
              </p>

              <Link
                href="/lien-he"
                className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#D7407A] px-6 font-bold text-white transition hover:bg-[#C33169]"
              >
                Trao đổi cùng chúng tôi
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-[24px] bg-[#FFF1F6] p-6 sm:p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#D7407A]">
                  <Users className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-extrabold text-[#42152D]">
                  Tiếp cận khách hàng mục tiêu
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Kết nối với mẹ bầu và mẹ có con nhỏ theo từng nhóm nhu cầu phù
                  hợp.
                </p>
              </div>

              <div className="rounded-[24px] bg-[#FFF9FB] p-6 sm:p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#D7407A]">
                  <Megaphone className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-extrabold text-[#42152D]">
                  Gia tăng nhận diện
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Mở rộng sự hiện diện thương hiệu qua các kênh trực tuyến và
                  hoạt động trực tiếp.
                </p>
              </div>

              <div className="rounded-[24px] bg-[#FFF9FB] p-6 sm:p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#D7407A]">
                  <Gift className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-extrabold text-[#42152D]">
                  Tăng trải nghiệm sản phẩm
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Đưa sản phẩm đến gần khách hàng thông qua quà tặng và hoạt
                  động dùng thử.
                </p>
              </div>

              <div className="rounded-[24px] bg-[#FFF1F6] p-6 sm:p-7">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#D7407A]">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <h3 className="mt-5 font-extrabold text-[#42152D]">
                  Hỗ trợ thúc đẩy doanh số
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Tạo thêm cơ hội chuyển đổi thông qua voucher và chương trình
                  ưu đãi.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#FFF9FB] px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-[1200px]">
          <SectionHeading
            eyebrow="QUY TRÌNH HỢP TÁC"
            title="Bắt đầu hành trình đồng hành cùng Cộng Đồng Bầu"
            description="Quy trình kết nối rõ ràng, linh hoạt theo nhu cầu và mục tiêu của từng đối tác."
          />

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {cooperationSteps.map((step, index) => (
              <article
                key={step.number}
                className="relative rounded-[24px] border border-pink-100 bg-white p-6"
              >
                <span className="text-4xl font-extrabold text-pink-200">
                  {step.number}
                </span>

                <h3 className="mt-5 font-extrabold text-[#42152D]">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-500">
                  {step.description}
                </p>

                {index < cooperationSteps.length - 1 && (
                  <div className="absolute -right-3 top-10 z-10 hidden h-7 w-7 items-center justify-center rounded-full bg-[#D7407A] text-white lg:flex">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#D7407A] px-4 py-16 sm:px-6 sm:py-20">
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-white/20" />
        <div className="pointer-events-none absolute -bottom-40 -left-20 h-96 w-96 rounded-full border border-white/20" />

        <div className="relative mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-bold tracking-widest text-white">
            <Handshake className="h-4 w-4" />
            KẾT NỐI ĐỐI TÁC
          </span>

          <h2 className="mt-6 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
            Cùng Cộng Đồng Bầu mang đến nhiều giá trị hơn cho mẹ và bé
          </h2>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-pink-100 sm:text-base">
            Hãy chia sẻ nhu cầu hợp tác của thương hiệu. Chúng tôi sẵn sàng cùng
            bạn tìm kiếm giải pháp phù hợp và xây dựng những hoạt động ý nghĩa.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link
              href="/lien-he"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-7 font-bold text-[#D7407A] shadow-lg transition hover:bg-pink-50"
            >
              Liên hệ hợp tác
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="mailto:"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/50 px-7 font-semibold text-white transition hover:bg-white/10"
            >
              <MessageCircle className="h-4 w-4" />
              Trao đổi với chúng tôi
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
