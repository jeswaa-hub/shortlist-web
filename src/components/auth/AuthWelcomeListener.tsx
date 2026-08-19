"use client";

import { useEffect, useRef } from "react";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export function AuthWelcomeListener() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { user, triggerWelcome } = useAuth();
  const triggeredRef = useRef(false);

  useEffect(() => {
    const isWelcomeParam = searchParams.get("welcome") === "true";
    if (isWelcomeParam && user && !triggeredRef.current) {
      triggeredRef.current = true;
      const isNew = searchParams.get("new") === "true";
      const userName = user.name || user.email.split("@")[0];

      // Remove welcome query param cleanly from URL
      const params = new URLSearchParams(searchParams.toString());
      params.delete("welcome");
      params.delete("new");
      const newUrl = params.toString() ? `${pathname}?${params.toString()}` : pathname;
      router.replace(newUrl);

      triggerWelcome(userName, isNew, pathname);
    }
  }, [searchParams, user, triggerWelcome, pathname, router]);

  return null;
}
