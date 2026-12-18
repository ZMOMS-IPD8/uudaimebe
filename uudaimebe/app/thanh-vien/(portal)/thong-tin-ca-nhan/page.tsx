import { redirect } from "next/navigation";
import { getCurrentMember } from "@/server/thanh-vien/auth";

export const instant = false;

function formatDate(value: string | Date | null | undefined) {
  if (!value) return "Chưa cập nhật";

  let year: number;
  let month: number;
  let day: number;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return "Chưa cập nhật";

    year = value.getUTCFullYear();
    month = value.getUTCMonth() + 1;
    day = value.getUTCDate();
  } else {
    const parts = value.slice(0, 10).split("-");

    if (parts.length !== 3) return "Chưa cập nhật";

    year = Number(parts[0]);
    month = Number(parts[1]);
    day = Number(parts[2]);

    const checkDate = new Date(Date.UTC(year, month - 1, day));

    if (
      Number.isNaN(checkDate.getTime()) ||
      checkDate.getUTCFullYear() !== year ||
      checkDate.getUTCMonth() + 1 !== month ||
      checkDate.getUTCDate() !== day
    ) {
      return "Chưa cập nhật";
    }
  }

  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;
}

function formatMemberType(value: string | null) {
  if (value === "me_bau") return "Mẹ bầu";
  if (value === "me_bim") return "Mẹ bỉm";
  return "Chưa xác định";
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="space-y-2">
      <p className="text-sm text-[#9294A0]">{label}</p>

      <div className="flex min-h-12 items-center rounded-xl border border-[#E7E7EC] bg-[#F8F8FA] px-4 py-3 text-sm font-medium text-[#20212A]">
        {value || "Chưa cập nhật"}
      </div>
    </div>
  );
}

export default async function ThongTinCaNhanPage() {
  const member = await getCurrentMember();

  if (!member?.thanh_vien) {
    redirect("/thanh-vien/dang-nhap");
  }

  const account = member;
  const profile = member.thanh_vien;

  return (
    <div className="space-y-7">
      <section>
        <p className="text-xs font-bold uppercase tracking-wider text-[#D7407A]">
          TÀI KHOẢN THÀNH VIÊN
        </p>

        <h1 className="mt-2 text-2xl font-extrabold text-[#20212A]">
          Thông tin cá nhân
        </h1>

        <p className="mt-2 text-sm leading-6 text-[#656775]">
          Thông tin tài khoản và hồ sơ thành viên của bạn.
        </p>
      </section>

      <section className="rounded-2xl border border-[#F5D6E3] bg-[#FFF5F8] p-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#D7407A]">
            <span className="text-xl">ⓘ</span>
          </div>

          <div>
            <p className="font-bold text-[#A92D60]">
              Thông tin tài khoản được quản lý cố định
            </p>

            <p className="mt-1 text-sm leading-6 text-[#805968]">
              Các thông tin cá nhân hiện chỉ được phép xem, không hỗ trợ tự
              chỉnh sửa trên hệ thống.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div>
          <h2 className="text-base font-bold text-[#20212A]">
            Thông tin tài khoản
          </h2>

          <p className="mt-1 text-sm text-[#9294A0]">
            Thông tin đăng ký tài khoản của bạn.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <InfoItem label="Họ và tên" value={account.ho_ten} />

          <InfoItem
            label="Số điện thoại"
            value={account.so_dien_thoai || "Chưa cập nhật"}
          />

          <InfoItem label="Email" value={account.email || "Chưa cập nhật"} />
        </div>
      </section>

      <div className="border-t border-[#E7E7EC]" />

      <section className="space-y-5">
        <div>
          <h2 className="text-base font-bold text-[#20212A]">
            Hồ sơ thành viên
          </h2>

          <p className="mt-1 text-sm text-[#9294A0]">
            Thông tin về hành trình chăm sóc mẹ và bé.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <InfoItem
            label="Loại thành viên"
            value={formatMemberType(profile.loai_thanh_vien)}
          />

          {profile.loai_thanh_vien === "me_bau" && (
            <InfoItem
              label="Ngày dự sinh"
              value={formatDate(profile.ngay_du_sinh)}
            />
          )}

          {profile.loai_thanh_vien === "me_bim" && (
            <InfoItem
              label="Ngày sinh của bé"
              value={formatDate(profile.ngay_sinh_cua_be)}
            />
          )}

          <InfoItem
            label="Tỉnh/thành đang sống"
            value={profile.tinh_thanh_dang_song || "Chưa cập nhật"}
          />
        </div>
      </section>

      <div className="rounded-xl border border-[#E7E7EC] p-4">
        <p className="text-sm font-semibold text-[#20212A]">
          Cần hỗ trợ thay đổi thông tin?
        </p>

        <p className="mt-1 text-sm leading-6 text-[#656775]">
          Vui lòng liên hệ bộ phận hỗ trợ của Cộng Đồng Bầu để được hướng dẫn.
        </p>
      </div>
    </div>
  );
}
