import Link from "next/link";
import {
  Phone,
  MessageCircle,
  Mail,
  MapPin,
  ArrowRight,
  Clock,
  Headset,
  Navigation,
  HeartHandshake,
} from "lucide-react";

const contactMethods = [
  {
    icon: Phone,
    title: "Điện thoại",
    description: "Liên hệ trực tiếp với chúng tôi qua số điện thoại",
    value: "0947 701 010",
    action: "Gọi ngay",
    href: "tel:0947701010",
    color: "bg-pink-50 text-[#D7407A]",
  },
  {
    icon: MessageCircle,
    title: "Zalo",
    description: "Nhắn tin để được tư vấn và hỗ trợ nhanh chóng",
    value: "0947 701 010",
    action: "Nhắn tin Zalo",
    href: "https://zalo.me/0947701010",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Mail,
    title: "Email",
    description: "Gửi thông tin, câu hỏi hoặc đề xuất hợp tác",
    value: "edu@z-moms.com",
    action: "Gửi email",
    href: "mailto:edu@z-moms.com",
    color: "bg-purple-50 text-purple-600",
  },
];

export default function LienHePage() {
  return (
    <main>
      <section className="relative overflow-hidden bg-[#FFF1F6] px-4 py-16 sm:px-6 sm:py-20">
        <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-pink-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/80 blur-3xl" />

        <div className="relative mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/80 px-4 py-2 text-xs font-bold tracking-wider text-[#D7407A]">
            <Headset className="h-4 w-4" />
            CỘNG ĐỒNG BẦU LUÔN SẴN SÀNG LẮNG NGHE
          </span>

          <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-[#42152D] sm:text-4xl lg:text-5xl">
            Kết nối với
            <span className="text-[#D7407A]"> Cộng Đồng Bầu</span>
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
            Chúng tôi luôn sẵn sàng hỗ trợ mẹ, giải đáp thắc mắc và đồng hành
            cùng các đối tác trong những chương trình dành cho mẹ và bé. Hãy
            liên hệ với chúng tôi qua các kênh bên dưới.
          </p>
        </div>
      </section>

      <section className="bg-white px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-[1200px]">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold tracking-[0.2em] text-[#D7407A]">
              CÁC KÊNH LIÊN HỆ
            </span>

            <h2 className="mt-4 text-2xl font-extrabold text-[#42152D] sm:text-3xl">
              Chúng tôi có thể hỗ trợ bạn qua
            </h2>

            <p className="mt-3 text-sm leading-7 text-gray-500 sm:text-base">
              Lựa chọn phương thức liên hệ thuận tiện nhất để kết nối với Cộng
              Đồng Bầu.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {contactMethods.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  key={item.title}
                  className="group flex flex-col rounded-[24px] border border-pink-100 bg-white p-6 shadow-[0_5px_24px_rgba(80,30,55,0.04)] transition duration-300 hover:-translate-y-1 hover:border-pink-200 hover:shadow-[0_16px_35px_rgba(215,64,122,0.10)] sm:p-7"
                >
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-[#D7407A]">
                    <Icon className="h-7 w-7" strokeWidth={1.8} />
                  </div>

                  <h3 className="mt-6 text-lg font-extrabold text-[#42152D]">
                    {item.title}
                  </h3>

                  <p className="mt-2 min-h-12 text-sm leading-6 text-gray-500">
                    {item.description}
                  </p>

                  <p className="mt-5 break-all text-lg font-extrabold text-[#D7407A]">
                    {item.value}
                  </p>

                  <Link
                    href={item.href}
                    target={
                      item.href.startsWith("https://") ? "_blank" : undefined
                    }
                    rel={
                      item.href.startsWith("https://")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#FFF1F6] px-5 text-sm font-bold text-[#D7407A] transition hover:bg-[#D7407A] hover:text-white"
                  >
                    {item.action}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-[#FFF9FB] px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-[1200px] gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="flex flex-col justify-center">
            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#D7407A]">
              <MapPin className="h-4 w-4" />
              ĐỊA CHỈ VĂN PHÒNG
            </span>

            <h2 className="mt-5 text-2xl font-extrabold leading-tight text-[#42152D] sm:text-3xl">
              Ghé thăm và kết nối trực tiếp với chúng tôi
            </h2>

            <p className="mt-4 text-sm leading-7 text-gray-500 sm:text-base">
              Cộng Đồng Bầu luôn chào đón mẹ, các nhãn hàng và đối tác đến trao
              đổi, tìm hiểu cơ hội hợp tác.
            </p>

            <div className="mt-7 flex items-start gap-4 rounded-2xl border border-pink-100 bg-white p-5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-[#D7407A]">
                <MapPin className="h-6 w-6" />
              </div>

              <div>
                <p className="text-sm font-bold text-[#42152D]">Địa chỉ</p>
                <p className="mt-2 text-sm leading-7 text-gray-600">
                  33/3 Bùi Đình Tuý, phường Bình Thạnh, Thành phố Hồ Chí Minh
                </p>
              </div>
            </div>

            <Link
              href="https://www.google.com/maps/search/?api=1&query=33%2F3+B%C3%B9i+%C4%90%C3%ACnh+Tu%C3%BD%2C+ph%C6%B0%E1%BB%9Dng+B%C3%ACnh+Th%E1%BA%A1nh%2C+Th%C3%A0nh+ph%E1%BB%91+H%E1%BB%93+Ch%C3%AD+Minh"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-12 w-fit items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-6 font-bold text-white shadow-lg shadow-pink-200 transition hover:bg-[#C33169]"
            >
              Xem chỉ đường
              <Navigation className="h-4 w-4" />
            </Link>
          </div>

          <div className="flex min-h-[320px] flex-col items-center justify-center overflow-hidden rounded-[28px] border border-pink-100 bg-white p-8 text-center shadow-sm sm:min-h-[400px]">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-pink-50 text-[#D7407A]">
              <MapPin className="h-10 w-10" />
            </div>

            <h3 className="mt-6 text-xl font-extrabold text-[#42152D]">
              Cộng Đồng Bầu
            </h3>

            <p className="mt-3 max-w-sm text-sm leading-7 text-gray-500">
              33/3 Bùi Đình Tuý, phường Bình Thạnh, Thành phố Hồ Chí Minh
            </p>

            <Link
              href="https://www.google.com/maps/search/?api=1&query=33%2F3+B%C3%B9i+%C4%90%C3%ACnh+Tu%C3%BD%2C+ph%C6%B0%E1%BB%9Dng+B%C3%ACnh+Th%E1%BA%A1nh%2C+Th%C3%A0nh+ph%E1%BB%91+H%E1%BB%93+Ch%C3%AD+Minh"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#D7407A] hover:underline"
            >
              Mở Google Maps
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-4xl rounded-[28px] border border-pink-100 bg-[#FFF9FB] p-7 text-center sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#D7407A] shadow-sm">
            <HeartHandshake className="h-7 w-7" />
          </div>

          <h2 className="mt-6 text-2xl font-extrabold text-[#42152D] sm:text-3xl">
            Bạn cần hỗ trợ hoặc muốn hợp tác cùng chúng tôi?
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-500 sm:text-base">
            Đừng ngần ngại kết nối. Cộng Đồng Bầu luôn sẵn sàng lắng nghe và
            cùng bạn tìm kiếm giải pháp phù hợp.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href="tel:0947701010"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-6 font-bold text-white transition hover:bg-[#C33169]"
            >
              <Phone className="h-4 w-4" />
              0947 701 010
            </a>

            <a
              href="mailto:edu@z-moms.com"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-pink-200 bg-white px-6 font-bold text-[#D7407A] transition hover:bg-pink-50"
            >
              <Mail className="h-4 w-4" />
              Gửi email cho chúng tôi
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
