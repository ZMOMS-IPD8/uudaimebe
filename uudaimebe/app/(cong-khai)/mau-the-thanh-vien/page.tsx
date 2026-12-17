import MembershipCardHero from "./components/MembershipCardHero";
import MembershipTemplateList from "./components/MembershipTemplateList";

export default function MembershipTemplatePage() {
  const zaloUrl = process.env.ZALO_GROUP_ACTIVATE || "https://zalo.me";

  return (
    <main className="min-h-screen w-full overflow-x-hidden bg-[#FFF9FB]">
      <MembershipCardHero />
      <MembershipTemplateList zaloUrl={zaloUrl} />
    </main>
  );
}
