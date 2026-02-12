import { Suspense } from "react";
import HomePage from "@/features/home/components/home-page";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="content-wrap section-pad">
          <p className="text-muted text-sm">Loading...</p>
        </div>
      }
    >
      <HomePage />
    </Suspense>
  );
}
