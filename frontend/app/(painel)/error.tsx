"use client";

import { useEffect } from "react";

// Erro dentro do painel (ex.: a API caiu no meio da navegação). Aparece no
// lugar da página, mas o cabeçalho com a navegação continua na tela.
export default function ErroPainel({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <h1 className="text-2xl font-bold text-marca-escura">Não foi possível carregar</h1>
      <p className="mt-3 text-sm text-slate-600">
        O servidor não respondeu como esperado. Se ele estava parado, pode levar alguns segundos para
        voltar.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-6 rounded-lg bg-marca px-5 py-2.5 text-sm font-semibold text-white hover:bg-marca-escura"
      >
        Tentar novamente
      </button>
    </div>
  );
}
