import Link from "next/link";
import type { ReactNode } from "react";

export default function CabecalhoPagina({
  titulo,
  descricao,
  voltar,
  acoes,
}: {
  titulo: ReactNode;
  descricao?: ReactNode;
  voltar?: { href: string; rotulo: string };
  acoes?: ReactNode;
}) {
  return (
    <div className="mb-8">
      {voltar && (
        <Link href={voltar.href} className="text-sm font-medium text-slate-500 hover:text-marca">
          ← {voltar.rotulo}
        </Link>
      )}
      <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-marca-escura">{titulo}</h1>
          {descricao && <p className="mt-1 text-sm text-slate-600">{descricao}</p>}
        </div>
        {acoes && <div className="flex flex-wrap items-center gap-2">{acoes}</div>}
      </div>
    </div>
  );
}
