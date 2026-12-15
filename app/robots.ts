import type { MetadataRoute } from "next";

const BASE_URL =
  process.env.NEXTAUTH_URL?.replace(/\/$/, "") || "http://localhost:3000";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard/", "/admin/", "/api/", "/booking/"],
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
