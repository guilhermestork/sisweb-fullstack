import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

// Só as páginas públicas.
const PAGINAS_PUBLICAS = ["/", "/login", "/cadastro"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGINAS_PUBLICAS.map((caminho) => ({
    url: new URL(caminho, SITE.url).toString(),
    changeFrequency: "monthly",
    priority: caminho === "/" ? 1 : 0.5,
  }));
}
