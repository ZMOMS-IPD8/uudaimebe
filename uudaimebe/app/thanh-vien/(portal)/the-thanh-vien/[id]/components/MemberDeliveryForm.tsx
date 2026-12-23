"use client";

import type { FormEvent } from "react";
import { useMemo, useState } from "react";
import administrativeData from "@/data/dia-gioi-hanh-chinh.json";

export type DeliveryFormData = {
  tinhThanh: string;
  phuongXa: string;
  diaChiCuThe: string;
  chiTietDiaChi: string;
  ghiChuGiaoHang: string;
};

type Ward = {
  id: string;
  name: {
    local: string;
  };
};

type Province = {
  id: string;
  name: {
    local: string;
  };
  ward: Ward[];
};

type AdministrativeData = {
  data: Province[];
};

type Props = {
  tenNguoiNhan: string;
  soDienThoaiNhan: string;
  form: DeliveryFormData;
  selectedCount: number;
  selectedQuantity: number;
  submitting: boolean;
  submitError: string;
  onChange: (field: keyof DeliveryFormData, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("vi-VN").format(value);
}

function normalizeText(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

const inputClassName =
  "w-full rounded-xl border border-[#E7E7EC] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#D7407A] focus:ring-2 focus:ring-pink-100 disabled:cursor-not-allowed disabled:bg-[#F8F8FA]";

const administrative = administrativeData as AdministrativeData;
const provinces = administrative.data;

export default function MemberDeliveryForm({
  tenNguoiNhan,
  soDienThoaiNhan,
  form,
  selectedCount,
  selectedQuantity,
  submitting,
  submitError,
  onChange,
  onSubmit,
}: Props) {
  const [provinceSearch, setProvinceSearch] = useState("");
  const [wardSearch, setWardSearch] = useState("");

  const [provinceOpen, setProvinceOpen] = useState(false);
  const [wardOpen, setWardOpen] = useState(false);

  const selectedProvince = useMemo(
    () => provinces.find((province) => province.name.local === form.tinhThanh),
    [form.tinhThanh],
  );

  const wards = selectedProvince?.ward ?? [];

  const filteredProvinces = useMemo(() => {
    const keyword = normalizeText(provinceSearch);

    if (!keyword) return provinces;

    return provinces.filter((province) =>
      normalizeText(province.name.local).includes(keyword),
    );
  }, [provinceSearch]);

  const filteredWards = useMemo(() => {
    const keyword = normalizeText(wardSearch);

    if (!keyword) return wards;

    return wards.filter((ward) =>
      normalizeText(ward.name.local).includes(keyword),
    );
  }, [wards, wardSearch]);

  function handleProvinceChange(provinceName: string) {
    onChange("tinhThanh", provinceName);
    onChange("phuongXa", "");

    setProvinceSearch("");
    setWardSearch("");
    setProvinceOpen(false);
    setWardOpen(false);
  }

  function handleWardChange(wardName: string) {
    onChange("phuongXa", wardName);
    setWardSearch("");
    setWardOpen(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <div className="border-t border-[#E7E7EC] pt-5">
        <h3 className="text-lg font-bold text-[#20212A]">Thông tin nhận quà</h3>

        <p className="mt-1 text-sm text-[#9294A0]">
          Họ tên và số điện thoại được lấy từ tài khoản đăng ký của bạn. Vui
          lòng cung cấp địa chỉ nhận quà.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#20212A]">
            Tên người nhận
          </label>
          <input
            value={tenNguoiNhan}
            readOnly
            className={`${inputClassName} cursor-not-allowed bg-[#F8F8FA] text-[#656775]`}
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#20212A]">
            Số điện thoại
          </label>
          <input
            value={soDienThoaiNhan}
            readOnly
            className={`${inputClassName} cursor-not-allowed bg-[#F8F8FA] text-[#656775]`}
          />
        </div>

        <div className="relative">
          <label className="mb-2 block text-sm font-semibold text-[#20212A]">
            Tỉnh / Thành phố *
          </label>

          <button
            type="button"
            onClick={() => {
              setProvinceOpen((current) => !current);
              setWardOpen(false);
            }}
            className={`${inputClassName} flex items-center justify-between text-left`}
          >
            <span
              className={form.tinhThanh ? "text-[#20212A]" : "text-[#9294A0]"}
            >
              {form.tinhThanh || "Chọn tỉnh / thành phố"}
            </span>
            <span className="text-[#9294A0]">⌄</span>
          </button>

          {provinceOpen && (
            <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-[#E7E7EC] bg-white shadow-xl">
              <div className="border-b border-[#F1F2F5] p-3">
                <input
                  autoFocus
                  value={provinceSearch}
                  onChange={(event) => setProvinceSearch(event.target.value)}
                  placeholder="Tìm tỉnh / thành phố..."
                  className={inputClassName}
                />

                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-[#9294A0]">
                    {filteredProvinces.length} kết quả
                  </span>

                  {provinceSearch && (
                    <button
                      type="button"
                      onClick={() => setProvinceSearch("")}
                      className="text-xs font-semibold text-[#D7407A]"
                    >
                      Xóa tìm kiếm
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-60 overflow-y-auto p-1">
                {filteredProvinces.length > 0 ? (
                  filteredProvinces.map((province) => (
                    <button
                      key={province.id}
                      type="button"
                      onClick={() => handleProvinceChange(province.name.local)}
                      className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-[#FFF5F8] ${
                        form.tinhThanh === province.name.local
                          ? "bg-[#FFF0F5] font-semibold text-[#D7407A]"
                          : "text-[#20212A]"
                      }`}
                    >
                      {province.name.local}
                    </button>
                  ))
                ) : (
                  <p className="px-3 py-6 text-center text-sm text-[#9294A0]">
                    Không tìm thấy tỉnh / thành phố
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="relative">
          <label className="mb-2 block text-sm font-semibold text-[#20212A]">
            Phường / Xã *
          </label>

          <button
            type="button"
            disabled={!selectedProvince}
            onClick={() => {
              setWardOpen((current) => !current);
              setProvinceOpen(false);
            }}
            className={`${inputClassName} flex items-center justify-between text-left`}
          >
            <span
              className={form.phuongXa ? "text-[#20212A]" : "text-[#9294A0]"}
            >
              {form.phuongXa ||
                (selectedProvince
                  ? "Chọn phường / xã"
                  : "Chọn tỉnh / thành phố trước")}
            </span>
            <span className="text-[#9294A0]">⌄</span>
          </button>

          {wardOpen && selectedProvince && (
            <div className="absolute left-0 right-0 top-full z-30 mt-2 overflow-hidden rounded-xl border border-[#E7E7EC] bg-white shadow-xl">
              <div className="border-b border-[#F1F2F5] p-3">
                <input
                  autoFocus
                  value={wardSearch}
                  onChange={(event) => setWardSearch(event.target.value)}
                  placeholder="Tìm phường / xã..."
                  className={inputClassName}
                />

                <div className="mt-2 flex items-center justify-between">
                  <span className="text-xs text-[#9294A0]">
                    {filteredWards.length} kết quả
                  </span>

                  {wardSearch && (
                    <button
                      type="button"
                      onClick={() => setWardSearch("")}
                      className="text-xs font-semibold text-[#D7407A]"
                    >
                      Xóa tìm kiếm
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-60 overflow-y-auto p-1">
                {filteredWards.length > 0 ? (
                  filteredWards.map((ward) => (
                    <button
                      key={ward.id}
                      type="button"
                      onClick={() => handleWardChange(ward.name.local)}
                      className={`w-full rounded-lg px-3 py-2.5 text-left text-sm transition hover:bg-[#FFF5F8] ${
                        form.phuongXa === ward.name.local
                          ? "bg-[#FFF0F5] font-semibold text-[#D7407A]"
                          : "text-[#20212A]"
                      }`}
                    >
                      {ward.name.local}
                    </button>
                  ))
                ) : (
                  <p className="px-3 py-6 text-center text-sm text-[#9294A0]">
                    Không tìm thấy phường / xã
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-[#20212A]">
            Địa chỉ cụ thể *
          </label>
          <input
            required
            maxLength={500}
            value={form.diaChiCuThe}
            onChange={(event) => onChange("diaChiCuThe", event.target.value)}
            placeholder="Số nhà, tên đường..."
            className={inputClassName}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-[#20212A]">
            Chi tiết địa chỉ
          </label>
          <input
            maxLength={500}
            value={form.chiTietDiaChi}
            onChange={(event) => onChange("chiTietDiaChi", event.target.value)}
            placeholder="Tòa nhà, tầng, căn hộ..."
            className={inputClassName}
          />
        </div>

        <div className="sm:col-span-2">
          <label className="mb-2 block text-sm font-semibold text-[#20212A]">
            Ghi chú giao hàng
          </label>
          <textarea
            rows={3}
            maxLength={1000}
            value={form.ghiChuGiaoHang}
            onChange={(event) => onChange("ghiChuGiaoHang", event.target.value)}
            placeholder="Ghi chú thêm cho đơn vị giao hàng (nếu có)"
            className={`${inputClassName} resize-y`}
          />
        </div>
      </div>

      {submitError && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-6 text-red-700">
          {submitError}
        </div>
      )}

      <div className="rounded-xl border border-[#F5D5E1] bg-[#FFF7FA] p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-[#656775]">Sản phẩm đã chọn</span>
          <span className="font-bold text-[#20212A]">{selectedCount}</span>
        </div>

        <div className="mt-2 flex items-center justify-between gap-3">
          <span className="text-sm text-[#656775]">Tổng số lượng quà</span>
          <span className="text-lg font-extrabold text-[#D7407A]">
            {formatNumber(selectedQuantity)}
          </span>
        </div>
      </div>

      <button
        type="submit"
        disabled={
          submitting || selectedCount === 0 || !tenNguoiNhan || !soDienThoaiNhan
        }
        className="w-full rounded-xl bg-[#D7407A] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#C33169] disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        {submitting ? "Đang tạo đơn..." : "Xác nhận đặt quà"}
      </button>

      <p className="text-center text-xs leading-5 text-[#9294A0]">
        Vui lòng kiểm tra kỹ sản phẩm và địa chỉ trước khi xác nhận. Mỗi thẻ chỉ
        được tạo một đơn giao quà, trừ trường hợp đơn trước bị từ chối hoặc hủy.
      </p>
    </form>
  );
}
