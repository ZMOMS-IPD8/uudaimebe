import Image from "next/image";
import type { ReactNode } from "react";

import { HomeHeader, HomeFooter } from "@/components/shared/HomeHeaderFooter";

type AuthLayoutProps = {
  children: ReactNode;
};

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FFF7FA]">
      <HomeHeader />

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:px-10 xl:px-16">
        <div className="mx-auto grid w-full max-w-[1180px] overflow-hidden rounded-[28px] border border-pink-100/80 bg-white shadow-[0_16px_60px_rgba(215,64,122,0.09)] lg:min-h-[660px] lg:grid-cols-[1fr_0.95fr]">
          {/* Banner bên trái */}
          <div className="relative hidden min-h-[660px] items-center justify-center overflow-hidden bg-white lg:flex">
            <Image
              src="/login-banner.png"
              alt="Mẹ bầu - Ưu đãi dành cho mẹ và bé"
              fill
              priority
              sizes="(min-width: 1024px) 51vw, 0px"
              className="object-contain object-center"
            />
          </div>

          {/* Khu vực form */}
          <div className="flex min-w-0 items-center justify-center bg-white px-5 py-10 sm:px-10 lg:px-12 xl:px-16">
            <div className="w-full max-w-[460px]">{children}</div>
          </div>
        </div>
      </main>

      <HomeFooter />
    </div>
  );
}
