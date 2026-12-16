import { CheckCircle2, Gift, Heart } from "lucide-react";

export default function MembershipCardHero() {
  return (
    <section className="relative isolate overflow-hidden border-b border-pink-100 bg-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-32 -top-32 -z-10 h-96 w-96 rounded-full bg-pink-100/70 blur-3xl"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 -left-32 -z-10 h-96 w-96 rounded-full bg-rose-100/70 blur-3xl"
      />

      <div className="container-app relative mx-auto w-full px-4 py-16 text-center sm:px-6 sm:py-20 lg:px-8">
        <div className="flex justify-center">
          <span className="inline-flex items-center justify-center gap-2 rounded-full border border-pink-200 bg-pink-50 px-4 py-2 text-xs font-bold tracking-widest text-[#D7407A]">
            <Heart size={14} />
            CỘNG ĐỒNG BẦU
          </span>
        </div>

        <h1 className="mx-auto mt-6 max-w-3xl text-center text-3xl font-extrabold leading-tight tracking-tight text-[#28202A] sm:text-4xl lg:text-5xl">
          Thẻ thành viên <span className="text-[#D7407A]">Cộng Đồng Bầu</span>
          <br className="hidden sm:block" />
          Đặc quyền dành riêng cho mẹ và bé
        </h1>

        <div className="mx-auto mt-5 w-full max-w-2xl">
          <p className="text-center text-sm leading-7 text-text-secondary sm:text-base">
            Tham gia Cộng Đồng Bầu để kết nối, chia sẻ hành trình làm mẹ và khám
            phá những chương trình ưu đãi, quà tặng cùng quyền lợi thiết thực
            dành riêng cho mẹ và bé.
          </p>
        </div>

        <div className="mx-auto mt-8 flex w-full max-w-4xl flex-wrap items-center justify-center gap-x-6 gap-y-4 text-sm text-slate-500">
          <div className="inline-flex items-center justify-center gap-2">
            <CheckCircle2 size={17} className="shrink-0 text-[#D7407A]" />
            <span>Đặc quyền dành riêng cho hội viên</span>
          </div>

          <div className="inline-flex items-center justify-center gap-2">
            <Gift size={17} className="shrink-0 text-[#D7407A]" />
            <span>Quà tặng và quyền lợi thiết thực</span>
          </div>

          <div className="inline-flex items-center justify-center gap-2">
            <Heart size={17} className="shrink-0 text-[#D7407A]" />
            <span>Đồng hành cùng mẹ và bé</span>
          </div>
        </div>
      </div>
    </section>
  );
}
