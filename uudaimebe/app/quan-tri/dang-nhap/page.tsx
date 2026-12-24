"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

type LoginResponse = {
  success: boolean;
  message?: string;
  data?: {
    id: string;
    ho_ten: string;
    email: string | null;
    so_dien_thoai: string | null;
    vai_tro: string;
  };
};

export default function AdminLoginPage() {
  const router = useRouter();

  const [soDienThoai, setSoDienThoai] = useState("");
  const [matKhau, setMatKhau] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const phone = soDienThoai.trim();

    if (!phone || !matKhau) {
      setError("Vui lòng nhập đầy đủ thông tin đăng nhập.");
      return;
    }

    if (!/^0[35789]\d{8}$/.test(phone)) {
      setError("Số điện thoại không hợp lệ.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/quan-tri/xac-thuc/dang-nhap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "same-origin",
        cache: "no-store",
        body: JSON.stringify({
          soDienThoai: phone,
          matKhau,
        }),
      });

      const result: LoginResponse = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.message || "Số điện thoại hoặc mật khẩu không chính xác.",
        );
        return;
      }

      if (result.data?.vai_tro !== "quan_tri") {
        setError("Tài khoản không có quyền truy cập trang quản trị.");
        return;
      }

      router.replace("/quan-tri");
      router.refresh();
    } catch {
      setError("Không thể kết nối đến máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <div className="login-decoration login-decoration-top" />
      <div className="login-decoration login-decoration-bottom" />

      <div className="login-card">
        <section className="login-brand">
          <div className="login-brand-decoration login-circle-one" />
          <div className="login-brand-decoration login-circle-two" />
          <div className="login-brand-decoration login-circle-three" />

          <div className="login-logo">
            <span className="login-logo-top">ƯU ĐÃI</span>
            <span className="login-logo-bottom">MẸ BÉ</span>
            <span className="login-logo-line" />
          </div>

          <div className="login-brand-content">
            <div className="login-brand-divider" />

            <h1>
              Quản lý
              <br />
              hệ thống
            </h1>

            <p>Hệ thống quản lý Ưu Đãi Mẹ Bé</p>
          </div>

          <div className="login-copyright login-copyright-brand">
            © 2026 Ưu Đãi Mẹ Bé. Đã đăng ký bản quyền.
          </div>
        </section>

        <section className="login-form-section">
          <div className="login-form-container">
            <div className="login-mobile-logo">
              <span className="login-logo-top">ƯU ĐÃI</span>
              <span className="login-logo-bottom">MẸ BÉ</span>
              <span className="login-logo-line" />
            </div>

            <div className="login-heading">
              <span className="login-eyebrow">QUẢN TRỊ HỆ THỐNG</span>

              <h2>Đăng nhập</h2>

              <p>Vui lòng đăng nhập để tiếp tục.</p>
            </div>

            <form onSubmit={handleSubmit} className="login-form">
              <div className="login-field">
                <label htmlFor="soDienThoai">Số điện thoại</label>

                <input
                  id="soDienThoai"
                  className="login-input"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="username"
                  autoFocus
                  value={soDienThoai}
                  onChange={(event) => {
                    setSoDienThoai(event.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Nhập số điện thoại"
                  disabled={loading}
                  maxLength={10}
                  required
                />
              </div>

              <div className="login-field">
                <label htmlFor="matKhau">Mật khẩu</label>

                <div className="login-password-wrapper">
                  <input
                    id="matKhau"
                    className="login-input login-password-input"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={matKhau}
                    onChange={(event) => {
                      setMatKhau(event.target.value);
                      if (error) setError("");
                    }}
                    placeholder="Nhập mật khẩu"
                    disabled={loading}
                    required
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword((current) => !current)}
                    disabled={loading}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  >
                    {showPassword ? "Ẩn" : "Hiện"}
                  </button>
                </div>
              </div>

              {error && (
                <div className="login-error" role="alert">
                  {error}
                </div>
              )}

              <button type="submit" className="login-submit" disabled={loading}>
                {loading ? (
                  <>
                    <span className="login-spinner" />
                    Đang đăng nhập...
                  </>
                ) : (
                  "Đăng nhập"
                )}
              </button>
            </form>

            <div className="login-footer">
              <p>© 2026 Ưu Đãi Mẹ Bé. Đã đăng ký bản quyền.</p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
