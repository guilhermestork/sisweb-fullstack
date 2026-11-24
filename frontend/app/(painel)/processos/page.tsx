import type { Metadata } from "next";
import { listarProcessos } from "@/lib/dados";

export const metadata: Metadata = {
  title: "Processos",
};

// Provisória (fase 2): só prova que a sessão funciona. Na fase 3 vira a
// lista completa, com filtro, criação, edição e exclusão.
export default async function Processos() {
  const processos = await listarProcessos();

  return (
    <>
      <h1 className="text-2xl font-bold text-marca-escura">Processos</h1>
      <ul className="mt-6 space-y-2">
        {processos.map((processo) => (
          <li key={processo.id} className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm">
            <strong>{processo.numero}</strong> · {processo.cliente.nome} · {processo.status}
          </li>
        ))}
      </ul>
    </>
  );
}
