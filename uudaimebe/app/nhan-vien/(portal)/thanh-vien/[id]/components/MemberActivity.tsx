type Member = NonNullable<
  Awaited<ReturnType<typeof import("@/server/nhan-vien").getMemberDetail>>
>;

type Props = {
  member: Member;
};

type Activity = {
  id: string;
  title: string;
  description: string;
  date: string | Date | null;
  type: "created" | "activated";
};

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

function getActivityLabel(type: Activity["type"]) {
  switch (type) {
    case "created":
      return "Hồ sơ";
    case "activated":
      return "Thẻ thành viên";
  }
}

function ActivityItem({ activity }: { activity: Activity }) {
  const isActivation = activity.type === "activated";

  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <span
          className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
            isActivation
              ? "bg-success-light text-success"
              : "bg-primary-light text-primary"
          }`}
        >
          {isActivation ? (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-4 w-4"
            >
              <rect x="3" y="5" width="18" height="14" rx="2" />
              <path d="M7 10h10M7 14h5" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-4 w-4"
            >
              <circle cx="12" cy="8" r="4" />
              <path d="M5 21a7 7 0 0 1 14 0" />
            </svg>
          )}
        </span>

        <span className="mt-2 w-px flex-1 bg-border" />
      </div>

      <div className="min-w-0 flex-1 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-text-primary">
              {activity.title}
            </p>

            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                isActivation
                  ? "bg-success-light text-success"
                  : "bg-primary-light text-primary"
              }`}
            >
              {getActivityLabel(activity.type)}
            </span>
          </div>

          <span className="text-xs text-text-muted">
            {formatDateTime(activity.date)}
          </span>
        </div>

        <p className="mt-1 text-sm leading-5 text-text-secondary">
          {activity.description}
        </p>
      </div>
    </div>
  );
}

export default function MemberActivity({ member }: Props) {
  const createdActivity: Activity = {
    id: "member-created",
    title: "Tạo hồ sơ thành viên",
    description: "Hồ sơ thành viên được ghi nhận trên hệ thống.",
    date: member.ngay_tao,
    type: "created",
  };

  const activationActivities: Activity[] = member.the_thanh_vien
    .filter((card) => Boolean(card.ngay_kich_hoat))
    .map((card) => {
      const cardName = card.ten_mau_the_luu || card.ten_the || "Thẻ thành viên";

      return {
        id: `card-activated-${card.id}`,
        title: "Kích hoạt thẻ thành viên",
        description: `Đã kích hoạt mẫu thẻ ${cardName}.`,
        date: card.ngay_kich_hoat,
        type: "activated",
      };
    });

  const activities: Activity[] = [
    createdActivity,
    ...activationActivities,
  ].sort((a, b) => {
    const dateA = a.date ? new Date(a.date).getTime() : 0;
    const dateB = b.date ? new Date(b.date).getTime() : 0;

    return dateB - dateA;
  });

  const activationCount = activationActivities.length;
  const recentActivities = activities.slice(0, 3);
  const hasMoreActivities = activities.length > 3;
  const latestActivity = activities[0];

  return (
    <section className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="border-b border-border p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-bold text-text-primary">Lịch sử hoạt động</h2>
            <p className="mt-1 text-xs text-text-muted">
              Theo dõi quá trình tham gia và kích hoạt thẻ của khách hàng.
            </p>
          </div>

          <span className="rounded-full bg-background-secondary px-3 py-1.5 text-xs font-semibold text-text-secondary">
            {activities.length} hoạt động
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl bg-background-secondary p-4">
            <p className="text-xs text-text-muted">Tổng hoạt động</p>
            <p className="mt-2 text-2xl font-bold text-text-primary">
              {activities.length}
            </p>
          </div>

          <div className="rounded-xl bg-success-light p-4">
            <p className="text-xs text-success">Lần kích hoạt thẻ</p>
            <p className="mt-2 text-2xl font-bold text-success">
              {activationCount}
            </p>
          </div>
        </div>

        {latestActivity && (
          <div className="mt-4 rounded-xl border border-border p-4">
            <p className="text-xs font-medium text-text-muted">
              Hoạt động gần nhất
            </p>

            <p className="mt-2 text-sm font-semibold text-text-primary">
              {latestActivity.title}
            </p>

            <p className="mt-1 text-sm text-text-secondary">
              {latestActivity.description}
            </p>

            <p className="mt-2 text-xs text-text-muted">
              {formatDateTime(latestActivity.date)}
            </p>
          </div>
        )}
      </div>

      <div className="p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-text-primary">
            Hoạt động gần đây
          </h3>

          <span className="text-xs text-text-muted">
            {recentActivities.length} gần nhất
          </span>
        </div>

        {activities.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm font-semibold text-text-secondary">
              Chưa có hoạt động
            </p>
            <p className="mt-1 text-xs text-text-muted">
              Lịch sử sẽ được cập nhật khi có hoạt động mới.
            </p>
          </div>
        ) : (
          <div>
            {recentActivities.map((activity) => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
          </div>
        )}

        {hasMoreActivities && (
          <details className="group mt-2 border-t border-border pt-4">
            <summary className="flex cursor-pointer list-none items-center justify-center gap-2 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-primary transition hover:bg-primary-light [&::-webkit-details-marker]:hidden">
              <span className="group-open:hidden">
                Xem toàn bộ {activities.length} hoạt động
              </span>

              <span className="hidden group-open:inline">Thu gọn lịch sử</span>

              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 transition-transform group-open:rotate-180"
              >
                <path d="m6 9 6 6 6-6" />
              </svg>
            </summary>

            <div className="mt-5">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-bold text-text-primary">
                  Toàn bộ lịch sử
                </h3>

                <span className="text-xs text-text-muted">Mới nhất trước</span>
              </div>

              <div className="max-h-[520px] overflow-y-auto pr-2">
                {activities.map((activity) => (
                  <ActivityItem key={activity.id} activity={activity} />
                ))}
              </div>
            </div>
          </details>
        )}

        {!hasMoreActivities && activities.length > 0 && (
          <p className="border-t border-border pt-4 text-center text-xs text-text-muted">
            Đã hiển thị toàn bộ lịch sử hiện có.
          </p>
        )}
      </div>
    </section>
  );
}
