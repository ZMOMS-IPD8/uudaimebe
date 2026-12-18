import Link from "next/link";

type Member = {
  id: string;
  ho_ten: string;
  email: string | null;
  so_dien_thoai: string | null;
  loai_thanh_vien: string | null;
  tinh_thanh_dang_song: string | null;
  trang_thai: boolean;
  ngay_tao: string;
  so_luong_the: number;
};

type MemberTableRowProps = {
  member: Member;
};

function formatDate(value: string | Date | null | undefined) {
  if (!value) return "—";

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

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

export default function MemberTableRow({ member }: MemberTableRowProps) {
  const detailUrl = `/nhan-vien/thanh-vien/${member.id}`;

  return (
    <tr className="group transition hover:bg-background-secondary/70">
      <td className="px-5 py-4">
        <Link
          href={detailUrl}
          className="block rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <span className="font-semibold text-text-primary transition group-hover:text-primary">
            {member.ho_ten}
          </span>
          <span className="mt-1 block text-xs text-text-muted">
            ID: {member.id.slice(0, 8).toUpperCase()}
          </span>
        </Link>
      </td>

      <td className="px-5 py-4">
        <Link href={detailUrl} className="block">
          <p className="text-text-primary">
            {member.so_dien_thoai || "Chưa cập nhật"}
          </p>
          <p className="mt-1 text-xs text-text-muted">
            {member.email || "Chưa có email"}
          </p>
        </Link>
      </td>

      <td className="px-5 py-4 text-text-secondary">
        <Link href={detailUrl} className="block">
          {getMemberType(member.loai_thanh_vien)}
        </Link>
      </td>

      <td className="px-5 py-4 text-text-secondary">
        <Link href={detailUrl} className="block">
          {member.tinh_thanh_dang_song || "—"}
        </Link>
      </td>

      <td className="px-5 py-4 text-center">
        <Link href={detailUrl} className="inline-flex">
          <span className="inline-flex min-w-8 items-center justify-center rounded-full bg-primary-light px-2.5 py-1 text-xs font-bold text-primary">
            {member.so_luong_the}
          </span>
        </Link>
      </td>

      <td className="px-5 py-4 text-text-secondary">
        <Link href={detailUrl} className="block">
          {formatDate(member.ngay_tao)}
        </Link>
      </td>

      <td className="px-5 py-4">
        <Link href={detailUrl} className="block">
          {member.trang_thai ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-success-light px-2.5 py-1 text-xs font-semibold text-success">
              <span className="h-1.5 w-1.5 rounded-full bg-success" />
              Hoạt động
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-danger-light px-2.5 py-1 text-xs font-semibold text-danger">
              <span className="h-1.5 w-1.5 rounded-full bg-danger" />
              Đã khóa
            </span>
          )}
        </Link>
      </td>
    </tr>
  );
}
