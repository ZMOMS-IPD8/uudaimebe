"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!identifier.trim() || !password) {
      setError("Vui lòng nhập đầy đủ thông tin đăng nhập.");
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
        body: JSON.stringify({
          identifier: identifier.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setError(data.message || "Thông tin đăng nhập không chính xác.");
        return;
      }

      if (data.account?.vaiTro !== "admin") {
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
        {/* Khu vực thương hiệu */}
        <section className="login-brand">
          <div className="login-brand-decoration login-circle-one" />
          <div className="login-brand-decoration login-circle-two" />
          <div className="login-brand-decoration login-circle-three" />

          {/* Logo chữ - có thể thay bằng hình ảnh sau này */}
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

        {/* Khu vực đăng nhập */}
        <section className="login-form-section">
          <div className="login-form-container">
            {/* Logo trên điện thoại */}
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
              {/* Email hoặc số điện thoại */}
              <div className="login-field">
                <label htmlFor="identifier">Email hoặc số điện thoại</label>

                <input
                  id="identifier"
                  className="login-input"
                  type="text"
                  autoComplete="username"
                  autoFocus
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="Nhập email hoặc số điện thoại"
                  disabled={loading}
                />
              </div>

              {/* Mật khẩu */}
              <div className="login-field">
                <label htmlFor="password">Mật khẩu</label>

                <div className="login-password-wrapper">
                  <input
                    id="password"
                    className="login-input login-password-input"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Nhập mật khẩu"
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    disabled={loading}
                    aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  >
                    {showPassword ? "Ẩn" : "Hiện"}
                  </button>
                </div>
              </div>

              {/* Thông báo lỗi */}
              {error && (
                <div className="login-error" role="alert">
                  {error}
                </div>
              )}

              {/* Nút đăng nhập */}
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
