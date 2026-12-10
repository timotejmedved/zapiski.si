import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/moj-racun"],
    },
    sitemap: "https://zapiski.si/sitemap.xml",
  };
}
