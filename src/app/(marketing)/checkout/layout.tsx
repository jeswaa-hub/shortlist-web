import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout — Upgrade to ShortList Pro",
  description: "Secure Stripe checkout to upgrade to ShortList Pro.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
