import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/login", "/signup", "/api/", "/forgot-password", "/auth/"],
    },
    sitemap: "https://easy-file.in/sitemap.xml",
  };
}
