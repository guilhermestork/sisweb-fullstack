import type { Metadata } from "next";
import Link from "next/link";
import Alerta from "@/components/Alerta";
import FormularioLogin from "./FormularioLogin";

export const metadata: Metadata = {
  title: "Entrar",
  description: "Acesse o sistema de gestão de clientes e processos do escritório.",
};

export default async function Login({ searchParams }: PageProps<"/login">) {
  const { de, sessao } = await searchParams;

  return (
    <section className="mx-auto w-full max-w-md px-6 py-16">
      <h1 className="text-2xl font-bold text-marca-escura">Entrar</h1>
      <p className="mt-2 text-sm text-slate-600">Use o e-mail e a senha cadastrados.</p>

      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {sessao === "expirada" && (
          <div className="mb-5">
            <Alerta tipo="aviso">Sua sessão expirou. Entre de novo para continuar.</Alerta>
          </div>
        )}
        <FormularioLogin de={typeof de === "string" ? de : undefined} />
      </div>

      <p className="mt-6 text-center text-sm text-slate-600">
        Ainda não tem conta?{" "}
        <Link href="/cadastro" className="font-semibold text-marca hover:underline">
          Criar conta
        </Link>
      </p>
    </section>
  );
}
