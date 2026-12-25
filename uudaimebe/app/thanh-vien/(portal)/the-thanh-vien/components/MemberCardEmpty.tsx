export default function MemberCardEmpty() {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#F0D6E1] bg-[#FFFAFC] px-5 py-10 text-center sm:px-8 sm:py-12">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0F5] text-2xl text-[#D7407A] sm:h-16 sm:w-16 sm:text-3xl">
        ♡
      </div>

      <h3 className="mt-4 text-sm font-bold text-[#49343D] sm:text-base">
        Bạn chưa có thẻ thành viên
      </h3>

      <p className="mx-auto mt-2 max-w-md text-xs leading-6 text-[#9294A0] sm:text-sm">
        Thẻ thành viên sẽ được hiển thị tại đây sau khi nhân viên hoàn tất kích
        hoạt cho tài khoản của bạn.
      </p>
    </div>
  );
}
