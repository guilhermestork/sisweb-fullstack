import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { SITE } from "@/lib/site";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.nome}: clientes e processos do escritório`,
    template: `%s · ${SITE.nome}`,
  },
  description: SITE.descricao,
  applicationName: SITE.nome,
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: SITE.nome,
  },
};

export const viewport: Viewport = {
  themeColor: "#1f3a5f",
};

// Layout raiz: só o que vale para TODAS as páginas (html, fonte, metadados).
// O cabeçalho do site público e o do painel ficam nos layouts dos grupos
// (site) e (painel), porque são diferentes.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <a
          href="#conteudo"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-marca focus:shadow-lg"
        >
          Ir para o conteúdo
        </a>
        {children}
      </body>
    </html>
  );
}
