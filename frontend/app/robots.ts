import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// As áreas logadas não interessam aos buscadores (e nem abrem sem login).
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/processos", "/clientes"] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
