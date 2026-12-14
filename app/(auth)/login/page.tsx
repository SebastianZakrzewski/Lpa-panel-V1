import { Suspense } from "react";

import { LoginForm } from "@/features/account/components/login-form";

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}