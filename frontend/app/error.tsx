"use client"; // error boundaries precisam ser Client Components

import { useEffect } from "react";

// Usamos retry(), e não reset(): no Next 16.4, retry() busca de novo os dados
// no servidor e renderiza a rota outra vez. É o que resolve quando a API
// demorou a responder (por exemplo, o Render "acordando").
export default function Erro({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="conteudo" className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <h1 className="text-3xl font-bold text-marca-escura">Algo deu errado</h1>
      <p className="mt-4 text-slate-600">
        Não conseguimos carregar esta página. Se o servidor estava parado, ele pode levar alguns
        segundos para voltar.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-8 rounded-lg bg-marca px-5 py-2.5 text-sm font-semibold text-white hover:bg-marca-escura"
      >
        Tentar novamente
      </button>
    </main>
  );
}
