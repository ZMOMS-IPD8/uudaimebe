import { Suspense } from "react";
import AuthLayout from "../components/AuthLayout";
import LoginForm from "./components/LoginForm";

export default function MemberLoginPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<div>Đang tải...</div>}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
