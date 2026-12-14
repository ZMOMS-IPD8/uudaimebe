import { HomeHeader, HomeFooter } from "@/components/shared/HomeHeaderFooter";

import {
  HeroBanner,
  IntroSection,
  BenefitsSection,
  MembershipJourneySection,
  MembershipSection,
  ProductsSection,
  HomeCTASection,
} from "@/components/shared/HomeSections";

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#FFF9FB] text-[#29212A]">
      <HomeHeader />

      <HeroBanner />
      <IntroSection />
      <BenefitsSection />
      <MembershipJourneySection />
      <MembershipSection />
      <ProductsSection />
      <HomeCTASection />

      <HomeFooter />
    </main>
  );
}
