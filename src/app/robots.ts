import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://shortlist-ai.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/pricing", "/checkout"],
        disallow: [
          "/api/",
          "/dashboard/",
          "/resumes/",
          "/applications/",
          "/ats-scanner/",
          "/cover-letters/",
          "/settings/",
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
