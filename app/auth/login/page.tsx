import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 items-center px-4 py-10">
      <div className="w-full">
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </main>
  );
}
