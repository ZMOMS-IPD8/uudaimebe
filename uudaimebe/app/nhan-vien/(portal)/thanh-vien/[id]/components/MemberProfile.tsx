type Member = NonNullable<
  Awaited<ReturnType<typeof import("@/server/nhan-vien").getMemberDetail>>
>;

type Props = {
  member: Member;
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

function formatDateTime(value: string | Date | null | undefined) {
  if (!value) return "Chưa cập nhật";

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) return "Chưa cập nhật";

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getMemberType(value: string | null) {
  if (value === "me_bau") return "Mẹ bầu";
  if (value === "me_bim") return "Mẹ bỉm";
  return "Chưa phân loại";
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string | number | null | undefined;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-text-muted">{label}</p>
      <p className="mt-1.5 break-words text-sm font-semibold text-text-primary">
        {value || "Chưa cập nhật"}
      </p>
    </div>
  );
}

export default function MemberProfile({ member }: Props) {
  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="border-b border-border pb-4">
          <h2 className="font-bold text-text-primary">Thông tin cá nhân</h2>
          <p className="mt-1 text-xs text-text-muted">
            Thông tin tài khoản và hồ sơ thành viên Cộng Đồng Bầu.
          </p>
        </div>

        <div className="grid gap-x-8 gap-y-6 pt-5 sm:grid-cols-2 lg:grid-cols-3">
          <InfoItem label="Họ và tên" value={member.ho_ten} />
          <InfoItem label="Số điện thoại" value={member.so_dien_thoai} />
          <InfoItem label="Email" value={member.email} />
          <InfoItem
            label="Loại thành viên"
            value={getMemberType(member.loai_thanh_vien)}
          />
          <InfoItem
            label="Tỉnh / Thành phố đang sống"
            value={member.tinh_thanh_dang_song}
          />
          <InfoItem
            label="Ngày tạo hồ sơ"
            value={formatDateTime(member.ngay_tao)}
          />
          <InfoItem
            label="Ngày dự sinh"
            value={formatDate(member.ngay_du_sinh)}
          />
          <InfoItem
            label="Ngày sinh của bé"
            value={formatDate(member.ngay_sinh_cua_be)}
          />
        </div>

        {member.ghi_chu && (
          <div className="mt-6 border-t border-border pt-5">
            <p className="text-xs text-text-muted">Ghi chú</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-text-secondary">
              {member.ghi_chu}
            </p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="font-bold text-text-primary">Địa chỉ nhận hàng</h2>
            <p className="mt-1 text-xs text-text-muted">
              Các địa chỉ đã lưu trong hồ sơ thành viên.
            </p>
          </div>

          <span className="rounded-full bg-info-light px-3 py-1 text-xs font-semibold text-info">
            {member.dia_chi.length} địa chỉ
          </span>
        </div>

        {member.dia_chi.length === 0 ? (
          <div className="py-10 text-center">
            <p className="font-semibold text-text-secondary">
              Chưa có địa chỉ nhận hàng
            </p>
            <p className="mt-1 text-xs text-text-muted">
              Thành viên chưa lưu địa chỉ trong hệ thống.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {member.dia_chi.map((address) => (
              <div key={address.id} className="py-5 last:pb-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-text-primary">
                    {address.ten_nguoi_nhan}
                  </p>

                  {address.mac_dinh && (
                    <span className="rounded-full bg-primary-light px-2.5 py-1 text-[10px] font-semibold text-primary">
                      Mặc định
                    </span>
                  )}

                  {!address.trang_thai && (
                    <span className="rounded-full bg-background-tertiary px-2.5 py-1 text-[10px] font-semibold text-text-muted">
                      Không hoạt động
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-text-secondary">
                  {address.so_dien_thoai_nhan}
                </p>

                <p className="mt-2 text-sm leading-6 text-text-primary">
                  {[
                    address.dia_chi_cu_the,
                    address.phuong_xa,
                    address.tinh_thanh,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>

                {address.chi_tiet_dia_chi && (
                  <p className="mt-1 text-xs text-text-muted">
                    Ghi chú: {address.chi_tiet_dia_chi}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
