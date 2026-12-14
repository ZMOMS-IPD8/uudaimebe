"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { validateRegister, type RegisterInput } from "@/lib/auth/validation";

import RegisterFields, {
  type FormData,
  type FormErrors,
  type MemberType,
} from "./RegisterFields";

type ApiResponse = {
  success?: boolean;
  code?: string;
  message?: string;
  errors?: Record<string, string>;
};

const initialForm: FormData = {
  hoTen: "",
  email: "",
  soDienThoai: "",
  matKhau: "",
  xacNhanMatKhau: "",
  loaiThanhVien: "me_bau",
  ngayDuSinh: "",
  ngaySinhCuaBe: "",
  tinhThanhDangSong: "",
};

export default function RegisterForm() {
  const router = useRouter();

  const [form, setForm] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  // ==========================================
  // UPDATE FIELD
  // ==========================================

  function updateField<K extends keyof FormData>(field: K, value: FormData[K]) {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [field]: undefined,
    }));

    setMessage("");
  }

  // ==========================================
  // CHANGE MEMBER TYPE
  // ==========================================

  function changeMemberType(type: MemberType) {
    if (loading || form.loaiThanhVien === type) return;

    setForm((prev) => ({
      ...prev,
      loaiThanhVien: type,
      ngayDuSinh: "",
      ngaySinhCuaBe: "",
    }));

    setErrors((prev) => ({
      ...prev,
      loaiThanhVien: undefined,
      ngayDuSinh: undefined,
      ngaySinhCuaBe: undefined,
    }));

    setMessage("");
  }

  // ==========================================
  // SUBMIT
  // ==========================================

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    setMessage("");
    setErrors({});

    const ngayDuSinh =
      form.loaiThanhVien === "me_bau" ? form.ngayDuSinh : undefined;

    const ngaySinhCuaBe =
      form.loaiThanhVien === "me_bim" ? form.ngaySinhCuaBe : undefined;

    const registerData: RegisterInput = {
      hoTen: form.hoTen,
      email: form.email,
      soDienThoai: form.soDienThoai,
      matKhau: form.matKhau,
      xacNhanMatKhau: form.xacNhanMatKhau,
      loaiThanhVien: form.loaiThanhVien,
      tinhThanhDangSong: form.tinhThanhDangSong,

      ...(form.loaiThanhVien === "me_bau" ? { ngayDuSinh } : { ngaySinhCuaBe }),
    };

    // VALIDATION
    const validation = validateRegister(registerData);

    if (!validation.success || !validation.data) {
      setErrors(validation.errors as FormErrors);
      setMessage("Vui lòng kiểm tra lại thông tin đăng ký.");
      return;
    }

    // TERMS
    if (!agreeTerms) {
      setMessage(
        "Vui lòng đồng ý với Điều khoản sử dụng và Chính sách quyền riêng tư.",
      );
      return;
    }

    // API PAYLOAD
    const payload: RegisterInput = {
      ...validation.data,

      ...(form.loaiThanhVien === "me_bau"
        ? { ngayDuSinh: ngayDuSinh! }
        : { ngaySinhCuaBe: ngaySinhCuaBe! }),
    };

    setLoading(true);

    try {
      const response = await fetch("/api/thanh-vien/xac-thuc/dang-ky", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      let result: ApiResponse;

      try {
        result = (await response.json()) as ApiResponse;
      } catch {
        throw new Error("Máy chủ trả về dữ liệu không hợp lệ.");
      }

      // API ERROR
      if (!response.ok) {
        if (
          result.errors &&
          typeof result.errors === "object" &&
          !Array.isArray(result.errors)
        ) {
          setErrors(result.errors as FormErrors);
        }

        setMessage(
          typeof result.message === "string"
            ? result.message
            : "Đăng ký chưa thành công. Vui lòng kiểm tra lại thông tin.",
        );

        return;
      }

      // SUCCESS
      router.push("/thanh-vien/dang-nhap?registered=1");
    } catch (error) {
      console.error("Register error:", error);

      setMessage(
        error instanceof Error
          ? error.message
          : "Không thể kết nối máy chủ. Vui lòng thử lại sau.",
      );
    } finally {
      setLoading(false);
    }
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <form onSubmit={handleSubmit} noValidate>
      <RegisterFields
        form={form}
        errors={errors}
        message={message}
        loading={loading}
        agreeTerms={agreeTerms}
        showPassword={showPassword}
        showConfirmPassword={showConfirmPassword}
        updateField={updateField}
        changeMemberType={changeMemberType}
        setAgreeTerms={setAgreeTerms}
        setShowPassword={setShowPassword}
        setShowConfirmPassword={setShowConfirmPassword}
      />

      {/* SUBMIT */}
      <button
        type="submit"
        disabled={loading}
        className="
          mt-4 w-full rounded-full
          bg-gradient-to-r from-[#f0448b] to-[#d91f70]
          px-5 py-3.5 text-sm font-bold text-white
          shadow-lg shadow-[#ec3681]/20
          transition hover:-translate-y-0.5 hover:shadow-xl
          disabled:cursor-not-allowed disabled:opacity-60
        "
      >
        {loading ? "Đang tạo tài khoản..." : "Đăng ký ngay"}
      </button>
    </form>
  );
}
