// URL pública do site, usada nos metadados (Open Graph), no sitemap e no
// robots. Ordem: SITE_URL (nossa) → VERCEL_PROJECT_PRODUCTION_URL (a Vercel
// define sozinha, sem "https://") → localhost em desenvolvimento.
// Sem protocolo, new URL() lançaria erro e o build falharia: por isso o
// "https://" é acrescentado quando falta.
function urlDoSite(): string {
  const url = process.env.SITE_URL || process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (!url) return "http://localhost:3001";
  return (/^https?:\/\//.test(url) ? url : `https://${url}`).replace(/\/+$/, "");
}

export const SITE = {
  nome: "Gestão Jurídica",
  descricao:
    "Sistema para escritórios de advocacia organizarem clientes e processos judiciais, com acesso só para usuários cadastrados.",
  url: urlDoSite(),
};
