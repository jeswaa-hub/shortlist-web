import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Pricing & Plans — ShortList Pro",
  description:
    "Explore simple and affordable pricing for ShortList. Get unlimited AI resume scans, tailored cover letter generations, and priority processing.",
  alternates: {
    canonical: "/pricing",
  },
  openGraph: {
    title: "Pricing & Plans — ShortList Pro",
    description:
      "Start free or upgrade to Pro for $9.99/month. 500 AI resume analyses, 500 cover letters, and advanced ATS suggestions.",
    url: "/pricing",
  },
};

export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
