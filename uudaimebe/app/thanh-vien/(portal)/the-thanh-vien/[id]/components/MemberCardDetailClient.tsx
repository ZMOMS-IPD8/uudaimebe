"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";

import MemberCardHeader from "./MemberCardHeader";
import MemberCardOverview from "./MemberCardOverview";
import MemberCardBenefits from "./MemberCardBenefits";
import MemberOrderSuccess from "./MemberOrderSuccess";
import MemberCardStates from "./MemberCardStates";
import MemberDeliveryForm, {
  type DeliveryFormData,
} from "./MemberDeliveryForm";

type Benefit = {
  id: string;
  san_pham_id: string | null;
  ten_san_pham: string;
  anh_san_pham: string | null;
  thuong_hieu: string | null;
  don_vi_tinh: string | null;
  so_luong: number;
  so_luong_da_dat: number;
  so_luong_da_giao: number;
  so_luong_con_lai: number;
  trang_thai: boolean;
};

type AvailableProduct = {
  id: string;
  san_pham_id: string | null;
  ten_san_pham: string;
  anh_san_pham: string | null;
  so_luong: number;
  so_luong_da_dat: number;
  so_luong_da_giao: number;
  so_luong_con_lai: number;
  don_vi_tinh: string | null;
  thuong_hieu: string | null;
};

type MemberCardDetail = {
  id: string;
  mau_the_id: string;
  ten_the: string;
  anh_the: string | null;
  anh_bia: string | null;
  trang_thai: string;
  so_luong_quyen_loi: number;
  so_luong_san_pham_con_lai: number;
  quyen_loi: Benefit[];
  co_don_hang: boolean;
  trang_thai_don_hang: string | null;
};

type MemberAccountInfo = {
  ho_ten: string;
  so_dien_thoai: string;
};

type ApiResponse<T> = {
  success: boolean;
  code?: string;
  message: string;
  data?: T;
};

type MemberProfileResponse = {
  account: {
    id: string;
    ho_ten: string | null;
    email: string | null;
    so_dien_thoai: string | null;
    vai_tro: string;
    trang_thai: string;
  };
};

type CreatedOrder = {
  id: string;
  ma_don_giao: string;
  trang_thai: string;
  tong_so_san_pham: number;
  ngay_tao: string;
};

const INITIAL_FORM: DeliveryFormData = {
  tinhThanh: "",
  phuongXa: "",
  diaChiCuThe: "",
  chiTietDiaChi: "",
  ghiChuGiaoHang: "",
};

export default function MemberCardDetailClient({ cardId }: { cardId: string }) {
  const [card, setCard] = useState<MemberCardDetail | null>(null);
  const [products, setProducts] = useState<AvailableProduct[]>([]);
  const [memberAccount, setMemberAccount] = useState<MemberAccountInfo | null>(
    null,
  );

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [form, setForm] = useState<DeliveryFormData>(INITIAL_FORM);

  const [loading, setLoading] = useState(true);
  const [productLoading, setProductLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");
  const [productError, setProductError] = useState("");
  const [submitError, setSubmitError] = useState("");

  const [hasBlockingOrder, setHasBlockingOrder] = useState(false);

  const [notFound, setNotFound] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrder | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCard() {
      try {
        setLoading(true);
        setError("");
        setNotFound(false);
        setProductLoading(false);

        setCard(null);
        setProducts([]);
        setMemberAccount(null);
        setSelectedIds([]);
        setCreatedOrder(null);

        setProductError("");
        setSubmitError("");
        setForm(INITIAL_FORM);

        setHasBlockingOrder(false);

        const response = await fetch(
          `/api/thanh-vien/the-thanh-vien/${encodeURIComponent(cardId)}`,
          {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
            signal: controller.signal,
          },
        );

        const result: ApiResponse<MemberCardDetail> = await response.json();

        if (response.status === 404) {
          setNotFound(true);
          return;
        }

        if (response.status === 401) {
          throw new Error(
            "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
          );
        }

        if (!response.ok || !result.success || !result.data) {
          throw new Error(result.message || "Không thể tải chi tiết thẻ.");
        }

        const cardData = result.data;

        setCard(cardData);

        const hasOrder = Boolean(cardData.co_don_hang);
        setHasBlockingOrder(hasOrder);

        const accountResponse = await fetch("/api/thanh-vien/xac-thuc/me", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        const accountResult: ApiResponse<MemberProfileResponse> =
          await accountResponse.json();

        if (accountResponse.status === 401) {
          throw new Error(
            "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
          );
        }

        if (
          !accountResponse.ok ||
          !accountResult.success ||
          !accountResult.data?.account
        ) {
          throw new Error(
            accountResult.message ||
              "Không thể tải thông tin tài khoản thành viên.",
          );
        }

        const account = accountResult.data.account;

        setMemberAccount({
          ho_ten: account.ho_ten?.trim() ?? "",
          so_dien_thoai: account.so_dien_thoai?.trim() ?? "",
        });

        if (hasOrder) {
          setProducts([]);
          setSelectedIds([]);
          setProductError("");
          return;
        }

        setProductLoading(true);
        setProductError("");

        try {
          const productResponse = await fetch(
            `/api/thanh-vien/the-thanh-vien/${encodeURIComponent(cardId)}/san-pham`,
            {
              method: "GET",
              credentials: "same-origin",
              cache: "no-store",
              signal: controller.signal,
            },
          );

          const productResult: ApiResponse<AvailableProduct[]> =
            await productResponse.json();

          if (productResponse.status === 401) {
            throw new Error(
              "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
            );
          }

          if (
            productResponse.status === 409 &&
            productResult.code === "ORDER_ALREADY_EXISTS"
          ) {
            setHasBlockingOrder(true);
            setProducts([]);
            setSelectedIds([]);
            setProductError("");
            setRetryKey((current) => current + 1);
            return;
          }

          if (!productResponse.ok || !productResult.success) {
            throw new Error(
              productResult.message || "Không thể tải danh sách sản phẩm.",
            );
          }

          setProducts(productResult.data ?? []);
        } catch (err) {
          if (err instanceof Error && err.name === "AbortError") {
            return;
          }

          setProductError(
            err instanceof Error
              ? err.message
              : "Không thể tải danh sách sản phẩm.",
          );
        } finally {
          if (!controller.signal.aborted) {
            setProductLoading(false);
          }
        }
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải dữ liệu.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadCard();

    return () => controller.abort();
  }, [cardId, retryKey]);

  const selectedProducts = useMemo(
    () =>
      hasBlockingOrder
        ? []
        : products.filter((product) => selectedIds.includes(product.id)),
    [products, selectedIds, hasBlockingOrder],
  );

  const selectedQuantity = selectedProducts.reduce(
    (total, product) => total + Number(product.so_luong_con_lai || 0),
    0,
  );

  function toggleProduct(productId: string) {
    if (hasBlockingOrder || submitting || productLoading || productError) {
      return;
    }

    const productExists = products.some(
      (product) =>
        product.id === productId && Number(product.so_luong_con_lai) > 0,
    );

    if (!productExists) {
      return;
    }

    setSelectedIds((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId],
    );

    setSubmitError("");
  }

  function toggleAllProducts() {
    if (hasBlockingOrder || submitting || productLoading || productError) {
      return;
    }

    const availableIds = products
      .filter((product) => Number(product.so_luong_con_lai) > 0)
      .map((product) => product.id);

    const allSelected =
      availableIds.length > 0 &&
      availableIds.every((id) => selectedIds.includes(id));

    setSelectedIds(allSelected ? [] : availableIds);
    setSubmitError("");
  }

  function updateForm(field: keyof DeliveryFormData, value: string) {
    if (hasBlockingOrder || submitting) {
      return;
    }

    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setSubmitError("");
  }

  async function handleCreateOrder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submitting) {
      return;
    }

    if (hasBlockingOrder) {
      setSelectedIds([]);
      setSubmitError(
        "Thẻ này hiện đã có đơn giao quà đang được xử lý. Bạn không thể tạo thêm đơn mới.",
      );
      return;
    }

    const validSelectedIds = selectedIds.filter((id) =>
      products.some(
        (product) => product.id === id && Number(product.so_luong_con_lai) > 0,
      ),
    );

    if (validSelectedIds.length === 0) {
      setSubmitError("Vui lòng chọn ít nhất một sản phẩm muốn nhận.");
      return;
    }

    if (!memberAccount?.ho_ten || !memberAccount?.so_dien_thoai) {
      setSubmitError(
        "Tài khoản chưa có đầy đủ họ tên hoặc số điện thoại. Vui lòng kiểm tra lại thông tin đăng ký.",
      );
      return;
    }

    if (!form.tinhThanh.trim()) {
      setSubmitError("Vui lòng chọn tỉnh / thành phố.");
      return;
    }

    if (!form.phuongXa.trim()) {
      setSubmitError("Vui lòng chọn phường / xã.");
      return;
    }

    if (!form.diaChiCuThe.trim()) {
      setSubmitError("Vui lòng nhập địa chỉ cụ thể để giao quà.");
      return;
    }

    setSubmitting(true);
    setSubmitError("");

    try {
      const response = await fetch("/api/thanh-vien/don-giao-hang", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          theThanhVienId: cardId,
          quyenLoiIds: validSelectedIds,
          tinhThanh: form.tinhThanh.trim(),
          phuongXa: form.phuongXa.trim(),
          diaChiCuThe: form.diaChiCuThe.trim(),
          chiTietDiaChi: form.chiTietDiaChi.trim(),
          ghiChuGiaoHang: form.ghiChuGiaoHang.trim(),
        }),
      });

      const result: ApiResponse<CreatedOrder> = await response.json();

      if (response.status === 401) {
        throw new Error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
      }

      if (response.status === 409 && result.code === "ORDER_ALREADY_EXISTS") {
        setHasBlockingOrder(true);
        setProducts([]);
        setSelectedIds([]);
        setProductError("");
        setSubmitError("");

        setRetryKey((current) => current + 1);
        return;
      }

      if (!response.ok || !result.success || !result.data) {
        throw new Error(result.message || "Không thể tạo đơn giao quà.");
      }

      setCreatedOrder(result.data);
      setSelectedIds([]);
      setHasBlockingOrder(true);
      setProducts([]);
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Không thể tạo đơn giao quà.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <MemberCardStates type="loading" />;
  }

  if (notFound) {
    return <MemberCardStates type="not-found" />;
  }

  if (error || !card) {
    return (
      <MemberCardStates
        type="error"
        message={error || "Đã xảy ra lỗi khi tải dữ liệu."}
        onRetry={() => setRetryKey((current) => current + 1)}
      />
    );
  }

  const benefits = card.quyen_loi ?? [];

  const totalQuantity = benefits.reduce(
    (total, item) => total + Number(item.so_luong || 0),
    0,
  );

  const orderedQuantity = benefits.reduce(
    (total, item) => total + Number(item.so_luong_da_dat || 0),
    0,
  );

  const deliveredQuantity = benefits.reduce(
    (total, item) => total + Number(item.so_luong_da_giao || 0),
    0,
  );

  const remainingQuantity = benefits.reduce(
    (total, item) => total + Number(item.so_luong_con_lai || 0),
    0,
  );

  const canCreateOrder =
    card.trang_thai === "da_kich_hoat" && !hasBlockingOrder;

  return (
    <div className="space-y-7">
      <MemberCardHeader
        tenThe={card.ten_the}
        anhThe={card.anh_the}
        anhBia={card.anh_bia}
        soLuongQuyenLoi={benefits.length}
        trangThai={card.trang_thai}
      />

      <MemberCardOverview
        totalQuantity={totalQuantity}
        orderedQuantity={orderedQuantity}
        deliveredQuantity={deliveredQuantity}
        remainingQuantity={remainingQuantity}
      />

      <MemberCardBenefits
        benefits={benefits}
        products={products}
        selectedIds={selectedIds}
        selectedQuantity={selectedQuantity}
        productLoading={productLoading}
        productError={productError}
        canCreateOrder={canCreateOrder}
        orderStatus={null}
        onToggleProduct={toggleProduct}
        onToggleAll={toggleAllProducts}
        onRetry={() => setRetryKey((current) => current + 1)}
      />

      <section className="space-y-5 rounded-2xl border border-[#E7E7EC] bg-white p-5 shadow-sm sm:p-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#D7407A]">
            NHẬN QUÀ TẶNG
          </p>

          <h2 className="mt-2 text-xl font-extrabold text-[#20212A]">
            Thông tin nhận quà
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#656775]">
            Vui lòng cung cấp địa chỉ nhận quà và kiểm tra thông tin trước khi
            xác nhận đặt quà.
          </p>
        </div>

        {createdOrder ? (
          <MemberOrderSuccess order={createdOrder} />
        ) : hasBlockingOrder ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="font-semibold text-amber-800">
              Thẻ đang có đơn giao quà
            </p>

            <p className="mt-2 text-sm leading-6 text-amber-700">
              Thẻ này hiện đã có đơn giao quà đang được xử lý. Bạn vẫn có thể
              xem đầy đủ quyền lợi sản phẩm nhưng chưa thể tạo thêm đơn mới.
              Chức năng đặt quà sẽ được mở lại khi đơn hiện tại bị hủy hoặc từ
              chối.
            </p>
          </div>
        ) : productLoading ? (
          <div className="rounded-xl border border-[#E7E7EC] bg-[#F8F8FA] p-4">
            <p className="text-sm text-[#656775]">
              Đang tải danh sách sản phẩm...
            </p>
          </div>
        ) : productError ? (
          <div className="rounded-xl border border-red-100 bg-red-50 p-4">
            <p className="text-sm text-red-700">{productError}</p>

            <button
              type="button"
              onClick={() => setRetryKey((current) => current + 1)}
              className="mt-3 text-sm font-semibold text-red-700 underline"
            >
              Tải lại dữ liệu
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-xl border border-[#E7E7EC] bg-[#F8F8FA] p-4">
            <p className="text-sm text-[#656775]">
              Hiện không còn sản phẩm có thể nhận. Bạn chưa thể tạo đơn giao quà
              từ thẻ này.
            </p>
          </div>
        ) : !memberAccount ? (
          <div className="rounded-xl border border-[#E7E7EC] bg-[#F8F8FA] p-4">
            <p className="text-sm text-[#656775]">
              Đang tải thông tin tài khoản...
            </p>
          </div>
        ) : !memberAccount.ho_ten || !memberAccount.so_dien_thoai ? (
          <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
            <p className="text-sm leading-6 text-amber-800">
              Tài khoản chưa có đầy đủ họ tên hoặc số điện thoại. Vui lòng kiểm
              tra thông tin đăng ký trước khi tạo đơn giao quà.
            </p>
          </div>
        ) : (
          <MemberDeliveryForm
            tenNguoiNhan={memberAccount.ho_ten}
            soDienThoaiNhan={memberAccount.so_dien_thoai}
            form={form}
            selectedCount={selectedIds.length}
            selectedQuantity={selectedQuantity}
            submitting={submitting}
            submitError={submitError}
            onChange={updateForm}
            onSubmit={handleCreateOrder}
          />
        )}
      </section>

      <section className="flex gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
        <span className="shrink-0 text-lg text-[#3478D4]">ⓘ</span>

        <div>
          <p className="text-sm font-bold text-[#3D638C]">Lưu ý về quyền lợi</p>

          <p className="mt-1 text-xs leading-6 text-[#64809C]">
            Khi tạo đơn thành công, số lượng sản phẩm đã chọn sẽ được ghi nhận
            là đã đặt. Nếu đơn bị từ chối hoặc hủy, số lượng này sẽ được hoàn
            lại theo trạng thái xử lý đơn.
          </p>
        </div>
      </section>
    </div>
  );
}
