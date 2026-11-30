"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatarCpf, normalizar } from "@/lib/formatar";
import type { ClienteNaLista } from "@/lib/tipos";

// Mesma ideia da lista de processos: dados do Server Component, busca no
// navegador. CPF pode ser buscado com ou sem pontuação.
export default function ListaClientes({ clientes }: { clientes: ClienteNaLista[] }) {
  const [busca, setBusca] = useState("");

  const visiveis = useMemo(() => {
    const termo = normalizar(busca.trim());
    const digitos = busca.replace(/\D/g, "");
    if (!termo) return clientes;
    return clientes.filter(
      (cliente) =>
        normalizar(cliente.nome).includes(termo) ||
        (digitos.length > 0 && cliente.cpf.includes(digitos)) ||
        (cliente.email && normalizar(cliente.email).includes(termo)),
    );
  }, [clientes, busca]);

  return (
    <>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500" aria-live="polite">
          {visiveis.length === clientes.length
            ? `${clientes.length} cliente(s)`
            : `${visiveis.length} de ${clientes.length} cliente(s)`}
        </p>
        <label className="sm:w-72">
          <span className="sr-only">Buscar clientes</span>
          <input
            type="search"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
            placeholder="Buscar por nome, CPF ou e-mail..."
            className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm outline-none focus:border-marca focus:ring-2 focus:ring-marca/20"
          />
        </label>
      </div>

      {visiveis.length === 0 ? (
        <p className="mt-4 rounded-xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
          Nenhum cliente encontrado.
        </p>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Nome</th>
                <th scope="col" className="px-4 py-3 font-medium">CPF</th>
                <th scope="col" className="hidden px-4 py-3 font-medium md:table-cell">Contato</th>
                <th scope="col" className="px-4 py-3 text-right font-medium">Processos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visiveis.map((cliente) => (
                <tr key={cliente.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <Link href={`/clientes/${cliente.id}`} className="font-medium text-marca hover:underline">
                      {cliente.nome}
                    </Link>
                  </td>
                  <td className="px-4 py-3 tabular-nums text-slate-700">{formatarCpf(cliente.cpf)}</td>
                  <td className="hidden px-4 py-3 text-slate-600 md:table-cell">
                    {[cliente.email, cliente.telefone].filter(Boolean).join(" · ") || "—"}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-slate-700">{cliente._count.processos}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
