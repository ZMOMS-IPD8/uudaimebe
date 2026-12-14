import Image from "next/image";
import type { ReactNode } from "react";
import { HomeHeader, HomeFooter } from "@/components/shared/HomeHeaderFooter";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#FFF7FA]">
      <HomeHeader />

      <main className="px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto w-full max-w-7xl overflow-hidden rounded-[28px] border border-pink-100 bg-white shadow-[0_12px_45px_rgba(215,64,122,0.10)]">
          <div className="grid min-h-[680px] lg:grid-cols-2">
            {/* BANNER */}
            <div className="relative min-h-[260px] overflow-hidden bg-[#FDE8F0] sm:min-h-[340px] lg:min-h-[680px]">
              <Image
                src="/registration-banner.png"
                alt="Ưu Đãi Mẹ Bé - Đồng hành cùng mẹ và bé"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-left"
              />
            </div>

            {/* FORM */}
            <div className="flex items-center justify-center bg-white px-5 py-10 sm:px-10 lg:px-14 xl:px-16">
              <div className="w-full max-w-[480px]">{children}</div>
            </div>
          </div>
        </div>
      </main>

      <HomeFooter />
    </div>
  );
}
