import { Suspense } from "react";

import AdminMemberDetail from "./components/AdminMemberDetail";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function AdminMemberDetailContent({ params }: Props) {
  const { id } = await params;

  return <AdminMemberDetail memberId={id} />;
}

function Loading() {
  return (
    <div className="space-y-6">
      <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
      <div className="h-40 animate-pulse rounded-2xl bg-slate-100" />
      <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
    </div>
  );
}

export default function AdminMemberDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<Loading />}>
      <AdminMemberDetailContent params={params} />
    </Suspense>
  );
}
