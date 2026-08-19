import type { Metadata } from "next";
import { DM_Sans, Inter, Instrument_Serif } from "next/font/google";
import { AuthProvider } from "@/lib/auth-context";
import { ConvexClientProvider } from "@/components/ConvexClientProvider";
import { ToastProvider } from "@/components/ui/toast";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-heading",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-editorial",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://shortlist-ai.com";

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: {
    default: "ShortList | AI Resume Optimizer & ATS Job Application Assistant",
    template: "%s | ShortList",
  },
  description:
    "Optimize your resume for any job with ShortList. Match your resume to job descriptions, find missing keywords with AI ATS scoring, and generate tailored cover letters in seconds.",
  keywords: [
    "AI Resume Builder",
    "ATS Resume Checker",
    "ATS Scanner",
    "Job Application Assistant",
    "Resume Keyword Matcher",
    "Cover Letter Generator",
    "AI Job Search",
    "Resume Optimization",
  ],
  authors: [{ name: "ShortList AI Team" }],
  creator: "ShortList AI",
  publisher: "ShortList AI",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "ShortList | AI Resume Optimizer & ATS Scanner",
    description:
      "Get your resume past ATS screens. Optimize your resume for specific job descriptions and generate tailored cover letters in seconds.",
    url: baseUrl,
    siteName: "ShortList",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/shortlist-logo.jpeg",
        width: 1200,
        height: 630,
        alt: "ShortList AI Resume & Application Assistant",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ShortList | AI Resume Optimizer & ATS Scanner",
    description:
      "Match your resume to job descriptions, get instant ATS score improvements, and generate customized cover letters.",
    images: ["/shortlist-logo.jpeg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png" },
      { url: "/shortlist-logo.jpeg", type: "image/jpeg" },
    ],
    apple: "/favicon.png",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "name": "ShortList",
      "applicationCategory": "BusinessApplication",
      "operatingSystem": "Web",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "USD",
        "category": "FreeTier"
      },
      "description":
        "AI-powered SaaS that helps job seekers optimize their resumes and cover letters for specific job descriptions using AI analysis and ATS scoring.",
      "url": baseUrl
    },
    {
      "@type": "Organization",
      "name": "ShortList AI",
      "url": baseUrl,
      "logo": `${baseUrl}/shortlist-logo.jpeg`
    },
    {
      "@type": "WebSite",
      "name": "ShortList",
      "url": baseUrl,
      "potentialAction": {
        "@type": "SearchAction",
        "target": `${baseUrl}/?q={search_term_string}`,
        "query-input": "required name=search_term_string"
      }
    }
  ]
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${dmSans.variable} ${inter.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <ConvexClientProvider>
          <AuthProvider>
            <ToastProvider>{children}</ToastProvider>
          </AuthProvider>
        </ConvexClientProvider>
      </body>
    </html>
  );
}
