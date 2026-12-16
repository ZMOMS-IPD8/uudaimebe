import Link from "next/link";
import { ArrowRight, GraduationCap, Clock, Heart, Phone } from "lucide-react";

import SectionHeading from "./components/SectionHeading";
import ClassSchedule from "./components/ClassSchedule";
import SpecialEventCard from "./components/SpecialEventCard";

const southernClasses = [
  {
    date: "18/12",
    hospital: "Bệnh viện Đa khoa Hoàn Hảo Kei Mei Kai",
  },
  {
    date: "19/12",
    hospital: "Bệnh viện Hoàn Mỹ Bình Dương",
  },
  {
    date: "26/12",
    hospital: "Bệnh viện Quốc tế City",
  },
  {
    date: "26/12",
    hospital: "Bệnh viện Âu Cơ",
  },
  {
    date: "26/12",
    hospital: "Bệnh viện Đại học Y Dược Shing Mark",
  },
];

const northernClasses = [
  {
    date: "19/12",
    hospital: "Bệnh viện Đa khoa Bắc Hà",
  },
  {
    date: "19/12",
    hospital: "Bệnh viện Đa khoa Hà Đông",
  },
  {
    date: "20/12",
    hospital: "Bệnh viện Đa khoa Hồng Ngọc – Phúc Trường Minh",
  },
  {
    date: "21/12",
    hospital: "Bệnh viện Phụ sản Hà Nội",
  },
  {
    date: "24/12",
    hospital: "Bệnh viện Phụ sản Trung ương",
  },
  {
    date: "26/12",
    hospital: "Bệnh viện Đại học Y Hải Phòng",
  },
  {
    date: null,
    hospital: "Bệnh viện Hữu nghị Việt Tiệp",
  },
];

const specialEvents = [
  {
    date: "20/12",
    hospital: "Bệnh viện Quốc tế Mỹ",
    description:
      "Ngày hội đặc biệt dành cho mẹ và bé với nhiều hoạt động trải nghiệm.",
    region: "Miền Nam",
  },
  {
    date: "26/12",
    hospital: "Bệnh viện Đa khoa MEDLATEC",
    description:
      "Ngày hội đặc biệt dành cho mẹ và bé với nhiều hoạt động trải nghiệm.",
    region: "Miền Bắc",
  },
];

export default function LopHocPage() {
  const totalClasses = southernClasses.length + northernClasses.length;

  return (
    <main>
      <section className="relative overflow-hidden bg-[#FFF1F6] px-4 py-14 sm:px-6 sm:py-20 lg:py-24">
        <div className="pointer-events-none absolute -right-24 -top-28 h-80 w-80 rounded-full bg-pink-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-white/80 blur-3xl" />

        <div className="relative mx-auto max-w-[1200px]">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-pink-200 bg-white/80 px-4 py-2 text-xs font-bold tracking-wider text-[#D7407A]">
              <GraduationCap className="h-4 w-4" />
              LỚP HỌC 1000 NGÀY VÀNG ĐẦU ĐỜI
            </span>

            <h1 className="mt-6 text-3xl font-extrabold leading-tight tracking-tight text-[#42152D] sm:text-4xl lg:text-5xl">
              Cùng mẹ chuẩn bị
              <span className="text-[#D7407A]"> hành trang đón bé yêu</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base sm:leading-8">
              Tham gia các lớp học tiền sản tại bệnh viện để cùng tìm hiểu kiến
              thức chăm sóc thai kỳ, chuẩn bị sinh nở và nuôi dưỡng bé trong
              những năm tháng đầu đời.
            </p>

            <a
              href="#lich-lop-hoc"
              className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-7 font-bold text-white shadow-lg shadow-pink-200 transition hover:bg-[#C33169]"
            >
              Xem lịch lớp học
              <ArrowRight className="h-4 w-4" />
            </a>
          </div>

          <div className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-white bg-white/80 p-5 text-center shadow-sm">
              <p className="text-3xl font-extrabold text-[#D7407A]">
                {totalClasses}
              </p>
              <p className="mt-2 text-xs font-semibold text-gray-500">
                Lịch lớp học
              </p>
            </div>

            <div className="rounded-2xl border border-white bg-white/80 p-5 text-center shadow-sm">
              <p className="text-3xl font-extrabold text-[#D7407A]">02</p>
              <p className="mt-2 text-xs font-semibold text-gray-500">
                Khu vực
              </p>
            </div>

            <div className="col-span-2 rounded-2xl border border-white bg-white/80 p-5 text-center shadow-sm sm:col-span-1">
              <p className="text-3xl font-extrabold text-[#D7407A]">
                {specialEvents.length.toString().padStart(2, "0")}
              </p>
              <p className="mt-2 text-xs font-semibold text-gray-500">
                Ngày hội lớn
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        id="lich-lop-hoc"
        className="scroll-mt-24 bg-white px-4 py-14 sm:px-6 sm:py-20"
      >
        <div className="mx-auto max-w-[1200px]">
          <SectionHeading
            eyebrow="LỊCH HỌC THÁNG 12/2026"
            title="Lịch lớp học tiền sản tại bệnh viện"
            description="Theo dõi lịch tổ chức lớp học tại các bệnh viện ở hai miền Nam và Bắc. Mẹ có thể lựa chọn địa điểm phù hợp để tham gia."
          />

          <div className="mt-12 grid items-start gap-6 lg:grid-cols-2">
            <ClassSchedule region="Miền Nam" classes={southernClasses} />

            <ClassSchedule region="Miền Bắc" classes={northernClasses} />
          </div>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-100 bg-amber-50/70 p-5">
            <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

            <div>
              <p className="text-sm font-bold text-[#42152D]">
                Lịch học đang được cập nhật
              </p>

              <p className="mt-1 text-sm leading-6 text-gray-600">
                Một số lịch tổ chức chưa có ngày cụ thể. Cộng Đồng Bầu sẽ cập
                nhật thông tin khi có lịch chính thức.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#FFF9FB] px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-[1200px]">
          <SectionHeading
            eyebrow="SỰ KIỆN ĐẶC BIỆT"
            title="Ngày hội lớn dành cho mẹ và bé"
            description="Những ngày hội đặc biệt với nhiều hoạt động trải nghiệm, kết nối và quà tặng dành cho gia đình."
          />

          <div className="mx-auto mt-12 grid max-w-4xl gap-6 md:grid-cols-2">
            {specialEvents.map((event) => (
              <SpecialEventCard key={event.hospital} event={event} />
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-4 py-14 sm:px-6 sm:py-20">
        <div className="mx-auto max-w-4xl rounded-[28px] border border-pink-100 bg-[#FFF9FB] p-7 text-center sm:p-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-[#D7407A] shadow-sm">
            <Heart className="h-7 w-7" />
          </div>

          <h2 className="mt-6 text-2xl font-extrabold text-[#42152D] sm:text-3xl">
            Cùng mẹ chuẩn bị hành trình chào đón bé yêu
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-500 sm:text-base">
            Mẹ cần thêm thông tin về lịch học hoặc các hoạt động tại bệnh viện?
            Hãy kết nối với Cộng Đồng Bầu để được hỗ trợ.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <a
              href="tel:0947701010"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-6 font-bold text-white transition hover:bg-[#C33169]"
            >
              <Phone className="h-4 w-4" />
              0947 701 010
            </a>

            <Link
              href="/lien-he"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-pink-200 bg-white px-6 font-bold text-[#D7407A] transition hover:bg-pink-50"
            >
              Liên hệ với chúng tôi
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
