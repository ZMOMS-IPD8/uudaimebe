import MemberCardDetailClient from "./components/MemberCardDetailClient";

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export const instant = false;

export const metadata = {
  title: "Chi tiết thẻ thành viên | Ưu Đãi Mẹ Bé",
};

export default async function MembershipCardDetailPage({ params }: PageProps) {
  const { id } = await params;

  return <MemberCardDetailClient cardId={id} />;
}
