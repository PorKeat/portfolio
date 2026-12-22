import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
      },
    ],
    sitemap: "https://sengporkeat.com/sitemap.xml",
    host: "https://sengporkeat.com",
  };
}
