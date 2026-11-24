import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Mesmo modelo de renderização e cache usado nas aulas: sem Cache
  // Components. As páginas que leem o cookie de sessão viram dinâmicas
  // sozinhas, e o fetch não guarda cache por padrão.
  cacheComponents: false,
  partialPrefetching: false,
  // Não divulga a tecnologia no cabeçalho "X-Powered-By".
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
