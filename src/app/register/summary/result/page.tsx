"use client";
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

/** Kept for old links: payment is now by bank transfer, shown on the summary page */
function Redirect() {
  const router = useRouter();
  const regId = useSearchParams().get("regId");
  useEffect(() => {
    router.replace(regId ? `/register/summary?id=${regId}` : "/courses");
  }, [regId, router]);
  return <p className="p-8 text-center text-slate-500">Loading…</p>;
}

export default function RegistrationResultPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">Loading…</p>}>
      <Redirect />
    </Suspense>
  );
}
