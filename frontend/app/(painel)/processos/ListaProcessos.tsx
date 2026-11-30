"use client";

import clsx from "clsx";
import Link from "next/link";
import { useMemo, useState } from "react";
import SeloStatus from "@/components/SeloStatus";
import { normalizar, ROTULO_STATUS } from "@/lib/formatar";
import { STATUS_PROCESSO, type Processo, type StatusProcesso } from "@/lib/tipos";

type Filtro = StatusProcesso | "todos";

// Client Component: os dados chegam prontos do Server Component (page.tsx),
// e o filtro roda no navegador, sem nova chamada à API a cada tecla.
export default function ListaProcessos({ processos }: { processos: Processo[] }) {
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("todos");

  const contagem = useMemo(() => {
    const porStatus: Record<Filtro, number> = { todos: processos.length, ativo: 0, arquivado: 0, encerrado: 0 };
    for (const processo of processos) porStatus[processo.status]++;
    return porStatus;
  }, [processos]);

  const visiveis = useMemo(() => {
    const termo = normalizar(busca.trim());
    return processos.filter((processo) => {
      if (filtro !== "todos" && processo.status !== filtro) return false;
      if (!termo) return true;
      const onde = [processo.numero, processo.cliente.nome, processo.vara, processo.comarca];
      return onde.some((texto) => normalizar(texto).includes(termo));
    });
  }, [processos, busca, filtro]);

  const opcoes: Filtro[] = ["todos", ...STATUS_PROCESSO];

  return (
    <>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label="Filtrar por situação" className="flex flex-wrap gap-2">
          {opcoes.map((opcao) => (
            <button
              key={opcao}
              type="button"
              onClick={() => setFiltro(opcao)}
              aria-pressed={filtro === opcao}
              className={clsx(
                "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                filtro === opcao
                  ? "bg-marca text-white"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50",
              )}
            >
              {opcao === "todos" ? "Todos" : ROTULO_STATUS[opcao]}{" "}
              <span className="opacity-70">({contagem[opcao]})</span>
            </button>
          ))}
        </div>

        <label className="sm:w-72">
          <span className="sr-only">Buscar processos</span>
          <input
            type="search"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Buscar por número, cliente, vara..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-marca focus:ring-2 focus:ring-marca/20"
          />
        </label>
      </div>

      <p className="mt-4 text-sm text-slate-500" aria-live="polite">
        {visiveis.length === processos.length
          ? `${processos.length} processo(s)`
          : `${visiveis.length} de ${processos.length} processo(s)`}
      </p>

      {visiveis.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
          Nenhum processo encontrado com esses filtros.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Número</th>
                <th scope="col" className="px-4 py-3 font-medium">Cliente</th>
                <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">Vara / Comarca</th>
                <th scope="col" className="hidden px-4 py-3 font-medium lg:table-cell">Responsável</th>
                <th scope="col" className="px-4 py-3 font-medium">Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visiveis.map((processo) => (
                <tr key={processo.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link href={`/processos/${processo.id}`} className="font-medium text-marca hover:underline">
                      {processo.numero}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-700">{processo.cliente.nome}</td>
                  <td className="hidden px-4 py-3 text-slate-600 md:table-cell">
                    {processo.vara} · {processo.comarca}
                  </td>
                  <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">
                    {processo.usuarioResponsavel.nome}
                  </td>
                  <td className="px-4 py-3">
                    <SeloStatus status={processo.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
