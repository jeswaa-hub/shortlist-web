import { Suspense } from "react";
import { LandingPageClient } from "@/components/landing/LandingPageClient";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-cream" />}>
      <LandingPageClient />
    </Suspense>
  );
}