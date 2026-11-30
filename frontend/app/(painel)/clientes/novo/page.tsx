import type { Metadata } from "next";
import CabecalhoPagina from "@/components/CabecalhoPagina";
import FormularioCliente from "./FormularioCliente";

export const metadata: Metadata = {
  title: "Novo cliente",
};

export default function NovoCliente() {
  return (
    <>
      <CabecalhoPagina
        titulo="Novo cliente"
        descricao="Depois do cadastro, você pode abrir processos para ele."
        voltar={{ href: "/clientes", rotulo: "Clientes" }}
      />
      <div className="max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <FormularioCliente />
      </div>
    </>
  );
}
