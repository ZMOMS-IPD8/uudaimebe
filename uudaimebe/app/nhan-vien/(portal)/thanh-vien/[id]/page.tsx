import Link from "next/link";
import { notFound } from "next/navigation";
import { getMemberDetail } from "@/server/nhan-vien";
import MemberProfile from "./components/MemberProfile";
import MemberCardList from "./components/MemberCardList";
import MemberActivity from "./components/MemberActivity";

export const instant = false;

type Props = {
  params: Promise<{
    id: string;
  }>;
};

function formatDate(value: string | Date | null | undefined) {
  if (!value) return "Chưa cập nhật";

  let date: Date;

  if (value instanceof Date) {
    date = value;
  } else if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    date = new Date(year, month - 1, day);
  } else {
    date = new Date(value);
  }

  if (Number.isNaN(date.getTime())) return "Chưa cập nhật";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function getMemberType(value: string | null) {
  if (value === "me_bau") return "Mẹ bầu";
  if (value === "me_bim") return "Mẹ bỉm";
  return "Chưa phân loại";
}

function getMemberStatus(status: boolean) {
  return status
    ? {
        label: "Đang hoạt động",
        className: "bg-success-light text-success",
      }
    : {
        label: "Đã khóa",
        className: "bg-danger-light text-danger",
      };
}

export default async function ThanhVienDetailPage({ params }: Props) {
  const { id } = await params;
  const member = await getMemberDetail(id);

  if (!member) {
    notFound();
  }

  const activeCards = member.the_thanh_vien.filter(
    (card) => card.trang_thai === "da_kich_hoat",
  );

  const memberStatus = getMemberStatus(member.trang_thai);

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/nhan-vien/thanh-vien"
          className="inline-flex items-center gap-2 text-sm font-medium text-text-secondary transition hover:text-primary"
        >
          <span aria-hidden="true">←</span>
          Danh sách thành viên
        </Link>

        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-text-muted">
              Cộng Đồng Bầu / Nhân viên / Thành viên / Chi tiết
            </p>

            <h1 className="mt-2 text-2xl font-bold text-text-primary">
              {member.ho_ten}
            </h1>

            <p className="mt-2 text-sm text-text-secondary">
              Hồ sơ khách hàng và quá trình sử dụng quyền lợi thẻ thành viên
              thuộc chương trình Ưu Đãi Mẹ Bé.
            </p>
          </div>

          <span
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${memberStatus.className}`}
          >
            {memberStatus.label}
          </span>
        </div>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-text-secondary">Loại thành viên</p>
          <p className="mt-3 text-lg font-bold text-text-primary">
            {getMemberType(member.loai_thanh_vien)}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-text-secondary">Tổng thẻ thành viên</p>
          <p className="mt-3 text-2xl font-bold text-text-primary">
            {member.the_thanh_vien.length}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-text-secondary">Thẻ đã kích hoạt</p>
          <p className="mt-3 text-2xl font-bold text-success">
            {activeCards.length}
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5">
          <p className="text-sm text-text-secondary">Ngày tạo hồ sơ</p>
          <p className="mt-3 text-lg font-bold text-text-primary">
            {formatDate(member.ngay_tao)}
          </p>
        </div>
      </section>

      <MemberProfile member={member} />

      <MemberCardList cards={member.the_thanh_vien} />

      <MemberActivity member={member} />

      <div>
        <Link
          href="/nhan-vien/thanh-vien"
          className="inline-flex h-10 items-center rounded-xl border border-border bg-card px-4 text-sm font-semibold text-text-secondary transition hover:border-primary hover:text-primary"
        >
          ← Quay lại danh sách
        </Link>
      </div>
    </div>
  );
}
