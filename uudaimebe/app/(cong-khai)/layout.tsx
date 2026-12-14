import type { ReactNode } from "react";

import { HomeHeader, HomeFooter } from "@/components/shared/HomeHeaderFooter";

interface CongKhaiLayoutProps {
  children: ReactNode;
}

export default function CongKhaiLayout({ children }: CongKhaiLayoutProps) {
  return (
    <>
      <HomeHeader />

      <div className="min-h-screen">{children}</div>

      <HomeFooter />
    </>
  );
}
