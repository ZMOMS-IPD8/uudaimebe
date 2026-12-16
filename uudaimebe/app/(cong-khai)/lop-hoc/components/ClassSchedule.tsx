import { Building2, Clock, MapPin } from "lucide-react";

type ClassItem = {
  date: string | null;
  hospital: string;
};

type Props = {
  region: string;
  classes: ClassItem[];
};

export default function ClassSchedule({ region, classes }: Props) {
  return (
    <div className="overflow-hidden rounded-[24px] border border-pink-100 bg-white shadow-[0_5px_24px_rgba(80,30,55,0.04)]">
      <div className="flex items-center gap-4 bg-[#D7407A] px-5 py-5 text-white sm:px-7">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
          <MapPin className="h-6 w-6" />
        </div>

        <div>
          <p className="text-xs font-semibold tracking-widest text-pink-100">
            LỊCH LỚP HỌC
          </p>
          <h3 className="mt-1 text-xl font-extrabold">{region}</h3>
        </div>
      </div>

      <div className="divide-y divide-pink-50 px-5 sm:px-7">
        {classes.map((item) => (
          <article
            key={item.hospital}
            className="flex items-start gap-4 py-5 sm:gap-5"
          >
            <div className="flex h-[66px] w-[66px] shrink-0 flex-col items-center justify-center rounded-2xl bg-[#FFF1F6] text-[#D7407A]">
              {item.date ? (
                <>
                  <span className="text-xl font-extrabold leading-none">
                    {item.date.split("/")[0]}
                  </span>
                  <span className="mt-1 text-[10px] font-bold tracking-wider">
                    THÁNG 12
                  </span>
                </>
              ) : (
                <>
                  <Clock className="h-5 w-5" />
                  <span className="mt-1 text-[9px] font-bold">CẬP NHẬT</span>
                </>
              )}
            </div>

            <div className="min-w-0 flex-1 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-bold tracking-wider text-[#D7407A]">
                  LỚP HỌC TIỀN SẢN
                </span>

                {!item.date && (
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-600">
                    Chưa cập nhật ngày
                  </span>
                )}
              </div>

              <h4 className="mt-2 text-sm font-extrabold leading-6 text-[#42152D] sm:text-base">
                {item.hospital}
              </h4>

              <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
                <Building2 className="h-3.5 w-3.5" />
                <span>{region}</span>
              </div>
            </div>
          </article>
        ))}
      </div>

      <div className="border-t border-pink-100 bg-[#FFF9FB] px-5 py-4 text-xs text-gray-500 sm:px-7">
        <span className="font-bold text-[#D7407A]">
          {classes.length} lịch lớp học
        </span>{" "}
        được cập nhật trong tháng 12/2026.
      </div>
    </div>
  );
}
