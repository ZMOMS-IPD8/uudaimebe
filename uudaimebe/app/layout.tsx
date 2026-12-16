import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam-pro",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Ưu Đãi Mẹ Bé",
    template: "%s | Ưu Đãi Mẹ Bé",
  },
  description:
    "Ưu Đãi Mẹ Bé - Nền tảng kết nối mẹ và bé với những đặc quyền, quà tặng, ưu đãi và chương trình dành riêng cho cộng đồng.",
  icons: {
    icon: "/logo-cdb.png",
    shortcut: "/logo-cdb.png",
    apple: "/logo-cdb.png",
  },
  applicationName: "Ưu Đãi Mẹ Bé",
  openGraph: {
    title: "Ưu Đãi Mẹ Bé",
    description:
      "Kết nối yêu thương, nhận đặc quyền và tận hưởng ưu đãi dành cho mẹ và bé.",
    siteName: "Ưu Đãi Mẹ Bé",
    locale: "vi_VN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={beVietnamPro.variable}>{children}</body>
    </html>
  );
}
