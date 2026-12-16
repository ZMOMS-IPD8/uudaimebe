import { Suspense } from "react";

import MembershipTemplateDetail from "./components/MembershipTemplateDetail";
import { LoadingView } from "./components/MembershipTemplateDetailParts";

export default function MembershipTemplateDetailPage() {
  return (
    <Suspense fallback={<LoadingView />}>
      <MembershipTemplateDetail />
    </Suspense>
  );
}
