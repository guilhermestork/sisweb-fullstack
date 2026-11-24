import type { Metadata } from "next";
import Link from "next/link";
import FormularioCadastro from "./FormularioCadastro";

export const metadata: Metadata = {
  title: "Criar conta",
  description: "Crie a sua conta para acessar os clientes e processos do escritório.",
};

export default function Cadastro() {
  return (
    <section className="mx-auto w-full max-w-md px-6 py-16">
      <h1 className="text-2xl font-bold text-marca-escura">Criar conta</h1>
      <p className="mt-2 text-sm text-slate-600">
        Advogados e funcionários do escritório. Depois do cadastro, você já entra no sistema.
      </p>

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <FormularioCadastro />
      </div>

      <p className="mt-6 text-center text-sm text-slate-600">
        Já tem conta?{" "}
        <Link href="/login" className="font-semibold text-marca hover:underline">
          Entrar
        </Link>
      </p>
    </section>
  );
}
