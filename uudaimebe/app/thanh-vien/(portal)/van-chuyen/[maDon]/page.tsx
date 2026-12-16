import Link from "next/link";

const ORDERS = [
  {
    id: "DH202612001",
    date: "14/12/2026",
    items: [
      { name: "Bộ quà chăm sóc mẹ và bé", quantity: 1 },
      { name: "Sản phẩm dùng thử", quantity: 2 },
    ],
    total: "450.000₫",
    payment: "Miễn phí",
    status: "Đang giao hàng",
    statusColor: "blue",
    address: "Phường Tân Bình, TP. Hồ Chí Minh",
  },
  {
    id: "DH202612002",
    date: "12/12/2026",
    items: [{ name: "Phiếu quà tặng thành viên", quantity: 1 }],
    total: "0₫",
    payment: "Quà tặng",
    status: "Đã giao hàng",
    statusColor: "green",
    address: "Phường An Khánh, TP. Hồ Chí Minh",
  },
  {
    id: "DH202612003",
    date: "08/12/2026",
    items: [{ name: "Bộ sản phẩm ưu đãi mẹ và bé", quantity: 1 }],
    total: "299.000₫",
    payment: "Chưa thanh toán",
    status: "Chờ xác nhận",
    statusColor: "orange",
    address: "Phường Gò Vấp, TP. Hồ Chí Minh",
  },
];

function OrderStatus({ status, color }: { status: string; color: string }) {
  const styles: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700 border-blue-100",
    green: "bg-green-50 text-green-700 border-green-100",
    orange: "bg-orange-50 text-orange-700 border-orange-100",
    red: "bg-red-50 text-red-700 border-red-100",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-semibold ${
        styles[color] || styles.blue
      }`}
    >
      <span className="mr-2 h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export default function MemberOrdersPage() {
  const totalOrders = ORDERS.length;
  const deliveringOrders = ORDERS.filter(
    (order) => order.status === "Đang giao hàng",
  ).length;
  const completedOrders = ORDERS.filter(
    (order) => order.status === "Đã giao hàng",
  ).length;

  return (
    <div className="space-y-7">
      {/* Header */}
      <section>
        <p className="text-xs font-bold uppercase tracking-wider text-[#D7407A]">
          TÀI KHOẢN THÀNH VIÊN
        </p>

        <h1 className="mt-2 text-2xl font-extrabold text-[#49343D]">
          Đơn hàng của tôi
        </h1>

        <p className="mt-2 text-sm text-[#9A7D89]">
          Theo dõi đơn hàng, quà tặng và tình trạng giao nhận.
        </p>
      </section>

      {/* Statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-pink-100 bg-[#FFF7FA] p-5">
          <p className="text-sm text-[#927985]">Tổng đơn hàng</p>
          <p className="mt-2 text-3xl font-extrabold text-[#49343D]">
            {String(totalOrders).padStart(2, "0")}
          </p>
          <p className="mt-1 text-xs text-[#A58B97]">Tất cả đơn đã tạo</p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
          <p className="text-sm text-blue-700">Đang giao hàng</p>
          <p className="mt-2 text-3xl font-extrabold text-blue-700">
            {String(deliveringOrders).padStart(2, "0")}
          </p>
          <p className="mt-1 text-xs text-blue-600">Đơn đang được vận chuyển</p>
        </div>

        <div className="rounded-2xl border border-green-100 bg-green-50/70 p-5">
          <p className="text-sm text-green-700">Đã hoàn thành</p>
          <p className="mt-2 text-3xl font-extrabold text-green-700">
            {String(completedOrders).padStart(2, "0")}
          </p>
          <p className="mt-1 text-xs text-green-600">Đơn đã giao thành công</p>
        </div>
      </section>

      {/* Order list */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-bold text-[#49343D]">Danh sách đơn hàng</h2>
            <p className="mt-1 text-xs text-[#A58B97]">
              Theo dõi thông tin và trạng thái từng đơn.
            </p>
          </div>

          <span className="rounded-full bg-[#FFF0F5] px-3 py-1.5 text-xs font-semibold text-[#D7407A]">
            {totalOrders} đơn hàng
          </span>
        </div>

        <div className="space-y-4">
          {ORDERS.map((order) => (
            <article
              key={order.id}
              className="overflow-hidden rounded-2xl border border-pink-100 bg-white shadow-sm transition hover:shadow-md"
            >
              {/* Order header */}
              <div className="flex flex-col justify-between gap-3 border-b border-pink-50 bg-[#FFFAFC] px-5 py-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-xs text-[#A58B97]">MÃ ĐƠN HÀNG</p>
                  <p className="mt-1 font-bold text-[#49343D]">{order.id}</p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-xs text-[#9A7D89]">
                    Ngày đặt: {order.date}
                  </span>
                  <OrderStatus
                    status={order.status}
                    color={order.statusColor}
                  />
                </div>
              </div>

              {/* Order body */}
              <div className="space-y-4 p-5">
                <div>
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#A58B97]">
                    Sản phẩm / Quà tặng
                  </p>

                  <div className="space-y-3">
                    {order.items.map((item) => (
                      <div key={item.name} className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF0F5] text-xl text-[#D7407A]">
                          ♡
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-[#49343D]">
                            {item.name}
                          </p>
                          <p className="mt-1 text-xs text-[#A58B97]">
                            Số lượng: {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 border-t border-pink-50 pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-[#A58B97]">Địa chỉ nhận hàng</p>
                    <p className="mt-1 text-sm font-medium text-[#745B67]">
                      {order.address}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs text-[#A58B97]">Tổng giá trị đơn</p>
                    <p className="mt-1 text-lg font-extrabold text-[#D7407A]">
                      {order.total}
                    </p>
                    <p className="mt-1 text-xs text-[#A58B97]">
                      {order.payment}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end border-t border-pink-50 pt-4">
                  <Link
                    href={`/thanh-vien/van-chuyen/${order.id}`}
                    className="inline-flex items-center gap-2 rounded-full border border-[#D7407A] px-5 py-2.5 text-sm font-semibold text-[#D7407A] transition hover:bg-[#D7407A] hover:text-white"
                  >
                    Xem chi tiết đơn hàng
                    <span>→</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Support */}
      <section className="flex gap-3 rounded-2xl border border-pink-100 bg-[#FFF7FA] p-4">
        <span className="text-xl">ⓘ</span>
        <div>
          <p className="text-sm font-bold text-[#A83265]">
            Cần hỗ trợ về đơn hàng?
          </p>
          <p className="mt-1 text-xs leading-6 text-[#9A7D89]">
            Nếu cần cập nhật thông tin giao nhận hoặc hỗ trợ về quà tặng, vui
            lòng liên hệ bộ phận chăm sóc khách hàng.
          </p>
          <Link
            href="/lien-he"
            className="mt-2 inline-block text-xs font-bold text-[#D7407A] hover:underline"
          >
            Liên hệ hỗ trợ →
          </Link>
        </div>
      </section>
    </div>
  );
}
