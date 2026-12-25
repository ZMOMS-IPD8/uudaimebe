import Link from "next/link";

import type { getMemberDeliveryOrderDetail } from "@/server/thanh-vien/don-giao-hang";

type Props = {
  order: Awaited<ReturnType<typeof getMemberDeliveryOrderDetail>>;
};

const STATUS_CONFIG: Record<
  string,
  {
    label: string;
    color: string;
    background: string;
    description: string;
  }
> = {
  cho_xu_ly: {
    label: "Chờ xác nhận",
    color: "text-amber-700",
    background: "bg-amber-50",
    description: "Đơn giao hàng đã được ghi nhận và đang chờ xác nhận.",
  },
  da_xac_nhan: {
    label: "Đã xác nhận",
    color: "text-blue-700",
    background: "bg-blue-50",
    description: "Đơn giao hàng đã được xác nhận và đang chuẩn bị bàn giao.",
  },
  dang_giao: {
    label: "Đang giao hàng",
    color: "text-indigo-700",
    background: "bg-indigo-50",
    description: "Đơn hàng đã được bàn giao cho đơn vị vận chuyển.",
  },
  giao_thanh_cong: {
    label: "Giao thành công",
    color: "text-emerald-700",
    background: "bg-emerald-50",
    description: "Đơn giao hàng đã được giao thành công đến người nhận.",
  },
  da_huy: {
    label: "Đã hủy",
    color: "text-gray-600",
    background: "bg-gray-100",
    description: "Đơn giao hàng đã bị hủy.",
  },
  tu_choi: {
    label: "Đã từ chối",
    color: "text-red-700",
    background: "bg-red-50",
    description: "Đơn giao hàng đã bị từ chối.",
  },
};

function formatDate(value: Date | string | null | undefined) {
  if (!value) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return null;

  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(date);
}

function getStatus(status: string) {
  return (
    STATUS_CONFIG[status] ?? {
      label: "Chưa xác định",
      color: "text-gray-600",
      background: "bg-gray-100",
      description: "Chưa có thông tin trạng thái đơn giao hàng.",
    }
  );
}

function InfoItem({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs text-[#9294a0]">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-[#20212a]">
        {value || "Chưa cập nhật"}
      </p>
    </div>
  );
}

function SectionTitle({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-5">
      <h2 className="text-base font-bold text-[#20212a]">{title}</h2>
      {description && (
        <p className="mt-1 text-sm leading-5 text-[#9294a0]">{description}</p>
      )}
    </div>
  );
}

function TimelineItem({
  title,
  date,
  description,
  active,
  last,
}: {
  title: string;
  date: string | null;
  description: string;
  active: boolean;
  last?: boolean;
}) {
  return (
    <div className="relative flex gap-4">
      <div className="flex flex-col items-center">
        <div
          className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
            active
              ? "bg-[#d7407a] text-white"
              : "border border-[#e7e7ec] bg-white text-[#9294a0]"
          }`}
        >
          {active ? (
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="m5 12 4 4L19 6" />
            </svg>
          ) : (
            <span className="h-2 w-2 rounded-full bg-current" />
          )}
        </div>

        {!last && (
          <div
            className={`my-1 min-h-8 w-px flex-1 ${
              active ? "bg-[#d7407a]/40" : "bg-[#e7e7ec]"
            }`}
          />
        )}
      </div>

      <div className={`min-w-0 flex-1 ${last ? "pb-0" : "pb-6"}`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p
            className={`text-sm font-semibold ${
              active ? "text-[#20212a]" : "text-[#9294a0]"
            }`}
          >
            {title}
          </p>
          {date && <span className="text-xs text-[#9294a0]">{date}</span>}
        </div>
        <p className="mt-1 text-xs leading-5 text-[#9294a0]">{description}</p>
      </div>
    </div>
  );
}

export default function OrderDetailUI({ order }: Props) {
  const status = getStatus(order.trang_thai);

  const address = [
    order.dia_chi_cu_the,
    order.chi_tiet_dia_chi,
    order.phuong_xa,
    order.tinh_thanh,
  ]
    .filter(Boolean)
    .join(", ");

  const timeline = [
    {
      title: "Đơn giao hàng được tạo",
      date: formatDate(order.ngay_tao),
      description: "Yêu cầu nhận quà của bạn đã được ghi nhận.",
      active: true,
    },
    ...(order.ngay_xac_nhan
      ? [
          {
            title: "Đơn giao hàng được xác nhận",
            date: formatDate(order.ngay_xac_nhan),
            description: "Đơn giao hàng đã được xác nhận.",
            active: true,
          },
        ]
      : []),
    ...(order.ngay_gui_hang
      ? [
          {
            title: "Đã bàn giao cho đơn vị vận chuyển",
            date: formatDate(order.ngay_gui_hang),
            description: order.ma_van_don
              ? `Mã vận đơn: ${order.ma_van_don}`
              : "Đơn hàng đã được bàn giao để giao đến người nhận.",
            active: true,
          },
        ]
      : []),
    ...(order.ngay_giao_thanh_cong
      ? [
          {
            title: "Giao hàng thành công",
            date: formatDate(order.ngay_giao_thanh_cong),
            description: "Đơn giao hàng đã được giao đến người nhận.",
            active: true,
          },
        ]
      : []),
    ...(order.trang_thai === "da_huy"
      ? [
          {
            title: "Đơn giao hàng đã hủy",
            date: formatDate(order.ngay_huy),
            description: order.ly_do_huy || "Đơn giao hàng đã được hủy.",
            active: true,
          },
        ]
      : []),
    ...(order.trang_thai === "tu_choi"
      ? [
          {
            title: "Đơn giao hàng bị từ chối",
            date: formatDate(order.ngay_tu_choi),
            description:
              order.ly_do_tu_choi || "Đơn giao hàng không được chấp nhận.",
            active: true,
          },
        ]
      : []),
  ];

  return (
    <main className="min-w-0 space-y-6">
      <div>
        <Link
          href="/thanh-vien/don-giao-hang"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#9294a0] transition hover:text-[#d7407a]"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="m15 18-6-6 6-6" />
          </svg>
          Quay lại danh sách đơn giao hàng
        </Link>

        <p className="mt-5 text-sm font-medium text-[#d7407a]">
          Cộng Đồng Bầu / Đơn giao hàng
        </p>

        <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-[#20212a] sm:text-3xl">
              Chi tiết đơn giao hàng
            </h1>
            <p className="mt-2 break-words text-sm text-[#9294a0]">
              Mã đơn:{" "}
              <span className="font-semibold text-[#20212a]">
                {order.ma_don_giao}
              </span>
            </p>
          </div>

          <span
            className={`inline-flex w-fit shrink-0 items-center rounded-full px-4 py-2 text-sm font-semibold ${status.color} ${status.background}`}
          >
            {status.label}
          </span>
        </div>
      </div>

      <section className="rounded-2xl border border-[#e7e7ec] bg-white p-5 sm:p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fcebf2] text-[#d7407a]">
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M3 6h12v12H3z" />
              <path d="M15 10h4l3 4v4h-7z" />
              <circle cx="7.5" cy="18" r="1.5" />
              <circle cx="18.5" cy="18" r="1.5" />
            </svg>
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="font-bold text-[#20212a]">{status.label}</h2>
            <p className="mt-1 text-sm leading-6 text-[#656775]">
              {status.description}
            </p>
            <p className="mt-2 text-xs text-[#9294a0]">
              Ngày tạo đơn: {formatDate(order.ngay_tao) || "—"}
            </p>
          </div>
        </div>
      </section>

      <div className="grid min-w-0 gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-[#e7e7ec] bg-white p-5 sm:p-6">
            <SectionTitle
              title="Sản phẩm / Quà tặng"
              description={`${order.tong_so_san_pham} loại sản phẩm · ${order.tong_so_luong} sản phẩm`}
            />

            <div className="divide-y divide-[#f1f2f5]">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#f8f8fa]">
                    {item.anh_san_pham ? (
                      <img
                        src={item.anh_san_pham}
                        alt={item.ten_san_pham}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <svg
                        className="h-7 w-7 text-[#d7407a]"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                      >
                        <path d="M20 12v8H4v-8" />
                        <path d="M2 7h20v5H2z" />
                        <path d="M12 7v13M12 7H8.5a2.5 2.5 0 1 1 2.5-2.5V7ZM12 7h3.5A2.5 2.5 0 1 0 13 4.5V7Z" />
                      </svg>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="break-words text-sm font-semibold leading-6 text-[#20212a]">
                      {item.ten_san_pham}
                    </p>
                    <p className="mt-1 text-xs text-[#656775]">
                      Số lượng: {item.so_luong}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#e7e7ec] bg-white p-5 sm:p-6">
            <SectionTitle
              title="Thông tin giao hàng"
              description="Địa chỉ và thông tin người nhận quà."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <InfoItem label="Người nhận" value={order.ten_nguoi_nhan} />
              <InfoItem
                label="Số điện thoại"
                value={order.so_dien_thoai_nhan}
              />
              <div className="sm:col-span-2">
                <InfoItem label="Địa chỉ nhận hàng" value={address} />
              </div>
              {order.ghi_chu_giao_hang && (
                <div className="sm:col-span-2">
                  <InfoItem
                    label="Ghi chú giao hàng"
                    value={order.ghi_chu_giao_hang}
                  />
                </div>
              )}
            </div>
          </section>

          {(order.don_vi_van_chuyen || order.ma_van_don) && (
            <section className="rounded-2xl border border-[#e7e7ec] bg-white p-5 sm:p-6">
              <SectionTitle
                title="Thông tin đơn vị vận chuyển"
                description="Thông tin bàn giao và mã vận đơn của đơn hàng."
              />

              <div className="grid gap-5 sm:grid-cols-2">
                <InfoItem
                  label="Đơn vị vận chuyển"
                  value={order.don_vi_van_chuyen}
                />
                <InfoItem label="Mã vận đơn" value={order.ma_van_don} />
              </div>
            </section>
          )}

          {(order.ly_do_huy || order.ly_do_tu_choi) && (
            <section className="rounded-2xl border border-red-100 bg-red-50/60 p-5 sm:p-6">
              <h2 className="font-bold text-red-700">
                {order.trang_thai === "da_huy"
                  ? "Lý do hủy đơn"
                  : "Lý do từ chối đơn"}
              </h2>
              <p className="mt-2 break-words text-sm leading-6 text-red-700">
                {order.ly_do_huy || order.ly_do_tu_choi}
              </p>
            </section>
          )}
        </div>

        <div className="min-w-0 space-y-6">
          <section className="rounded-2xl border border-[#e7e7ec] bg-white p-5 sm:p-6">
            <SectionTitle
              title="Tiến trình đơn giao hàng"
              description="Các mốc xử lý được ghi nhận trên hệ thống."
            />

            <div>
              {timeline.map((item, index) => (
                <TimelineItem
                  key={`${item.title}-${index}`}
                  title={item.title}
                  date={item.date}
                  description={item.description}
                  active={item.active}
                  last={index === timeline.length - 1}
                />
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[#e7e7ec] bg-white p-5">
            <h2 className="font-bold text-[#20212a]">Thông tin đơn hàng</h2>

            <div className="mt-4 space-y-4">
              <InfoItem label="Mã đơn hàng" value={order.ma_don_giao} />
              <InfoItem label="Ngày tạo" value={formatDate(order.ngay_tao)} />
              <InfoItem
                label="Cập nhật gần nhất"
                value={formatDate(order.ngay_cap_nhat)}
              />
              <InfoItem
                label="Số loại sản phẩm"
                value={`${order.tong_so_san_pham} loại`}
              />
              <InfoItem
                label="Tổng số lượng"
                value={`${order.tong_so_luong} sản phẩm`}
              />
            </div>
          </section>

          <section className="rounded-2xl border border-[#f4dce6] bg-[#fff7fa] p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#fcebf2] text-[#d7407a]">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 11v5M12 8h.01" />
                </svg>
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-bold text-[#a83265]">
                  Cần hỗ trợ về đơn giao hàng?
                </h3>
                <p className="mt-1 text-xs leading-5 text-[#927985]">
                  Nếu cần hỗ trợ về quà tặng hoặc thông tin giao nhận, vui lòng
                  liên hệ bộ phận chăm sóc khách hàng.
                </p>
                <Link
                  href="/lien-he"
                  className="mt-3 inline-flex text-xs font-bold text-[#d7407a] hover:underline"
                >
                  Liên hệ hỗ trợ →
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
