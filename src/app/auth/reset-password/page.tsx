import { Suspense } from "react";
import ResetPasswordPage from "@/features/auth/components/reset-password-page";

export default function Page() {
  return (
    <Suspense
      fallback={
        <section className="content-wrap section-pad">
          <div className="mx-auto w-full max-w-xl">
            <div className="surface-card rounded-2xl p-6">
              <p className="text-muted text-sm">Loading...</p>
            </div>
          </div>
        </section>
      }
    >
      <ResetPasswordPage />
    </Suspense>
  );
}
