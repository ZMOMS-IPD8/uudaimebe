import { Suspense } from "react";

import CardTemplateDetail from "./components/CardTemplateDetail";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function CardTemplateDetailContent({ params }: Props) {
  const { id } = await params;

  return <CardTemplateDetail id={id} />;
}

function LoadingFallback() {
  return (
    <div className="flex min-h-64 items-center justify-center">
      <div className="text-sm text-slate-500">
        Đang tải thông tin mẫu thẻ...
      </div>
    </div>
  );
}

export default function CardTemplateDetailPage({ params }: Props) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <CardTemplateDetailContent params={params} />
    </Suspense>
  );
}
