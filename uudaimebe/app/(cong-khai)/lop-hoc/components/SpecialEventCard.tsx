import Link from "next/link";
import {
  CalendarDays,
  MapPin,
  PartyPopper,
  Sparkles,
  ArrowRight,
} from "lucide-react";

type SpecialEvent = {
  date: string;
  hospital: string;
  description: string;
  region: string;
};

type Props = {
  event: SpecialEvent;
};

const REGISTRATION_URL = "https://1000ngayvang.z-moms.com/";

export default function SpecialEventCard({ event }: Props) {
  return (
    <article className="group overflow-hidden rounded-[26px] border border-pink-100 bg-white shadow-[0_5px_24px_rgba(80,30,55,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_35px_rgba(215,64,122,0.10)]">
      <div className="relative overflow-hidden bg-[#D7407A] p-6 text-white sm:p-8">
        <div className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full border border-white/20" />

        <div className="relative flex items-center justify-between">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-wider">
            <PartyPopper className="h-3.5 w-3.5" />
            NGÀY HỘI LỚN
          </span>

          <Sparkles className="h-6 w-6 text-pink-100" />
        </div>

        <div className="relative mt-7 flex items-end justify-between">
          <div>
            <p className="text-xs font-semibold tracking-widest text-pink-100">
              THÁNG 12/2026
            </p>
            <p className="mt-1 text-5xl font-extrabold">
              {event.date.split("/")[0]}
            </p>
          </div>

          <CalendarDays className="mb-1 h-12 w-12 text-white/70" />
        </div>
      </div>

      <div className="p-6 sm:p-8">
        <span className="text-[10px] font-bold tracking-widest text-[#D7407A]">
          {event.region.toUpperCase()}
        </span>

        <h3 className="mt-3 text-xl font-extrabold leading-snug text-[#42152D]">
          {event.hospital}
        </h3>

        <p className="mt-3 text-sm leading-7 text-gray-500">
          {event.description}
        </p>

        <div className="mt-6 flex items-center gap-2 border-t border-pink-100 pt-5 text-sm font-semibold text-[#D7407A]">
          <MapPin className="h-4 w-4 shrink-0" />
          <span>{event.hospital}</span>
        </div>

        <Link
          href={REGISTRATION_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#D7407A] px-6 font-bold text-white shadow-md shadow-pink-200 transition hover:bg-[#C33169]"
        >
          Đăng ký tham gia
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}
