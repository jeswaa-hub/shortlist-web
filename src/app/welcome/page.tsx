"use client";

import { Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { AuthWelcomeScreen } from "@/components/auth/AuthWelcomeScreen";

function WelcomeContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const nameParam = searchParams.get("name");
  const isNewParam = searchParams.get("new") === "true";
  const isAdmin = user?.role === "shortlist-admin";
  const defaultTarget = isAdmin ? "/admin" : "/dashboard";
  const rawReturnTo = searchParams.get("returnTo") || defaultTarget;
  const returnTo = isAdmin && rawReturnTo === "/dashboard" ? "/admin" : rawReturnTo;

  const userName = nameParam || user?.name || user?.email?.split("@")[0] || "there";

  return (
    <AuthWelcomeScreen
      userName={userName}
      isNewUser={isNewParam}
      onComplete={() => {
        router.replace(returnTo);
      }}
    />
  );
}

export default function WelcomePage() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 bg-[#F7F6F2] flex items-center justify-center" />
      }
    >
      <WelcomeContent />
    </Suspense>
  );
}
