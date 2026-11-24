"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/processos", rotulo: "Processos" },
  { href: "/clientes", rotulo: "Clientes" },
];

// Client Component só por causa do usePathname: destacar a seção atual.
export default function NavPainel() {
  const caminho = usePathname();

  return (
    <ul className="flex items-center gap-1">
      {LINKS.map((link) => {
        const ativo = caminho === link.href || caminho.startsWith(`${link.href}/`);
        return (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={ativo ? "page" : undefined}
              className={clsx(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                ativo ? "bg-marca-clara text-marca" : "text-slate-600 hover:text-marca",
              )}
            >
              {link.rotulo}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
