import Link from "next/link";

export default function MemberCardEmpty() {
  return (
    <div className="rounded-2xl border border-dashed border-pink-200 bg-[#FFF9FB] px-5 py-14 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF0F5] text-3xl text-[#D7407A]">
        ♡
      </div>

      <h3 className="mt-5 text-base font-bold text-[#49343D]">
        Bạn chưa có thẻ thành viên
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#9294A0]">
        Thẻ thành viên sẽ hiển thị tại đây sau khi được nhân viên kích hoạt
        thành công.
      </p>

      <Link
        href="/mau-the-thanh-vien"
        className="mt-5 inline-flex items-center justify-center rounded-xl bg-[#D7407A] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#C33169]"
      >
        Tìm hiểu về thẻ
      </Link>
    </div>
  );
}
