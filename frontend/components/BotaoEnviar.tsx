"use client";

import clsx from "clsx";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

// useFormStatus lê o estado do <form> em volta: enquanto a Server Action
// roda, o botão fica desabilitado (evita envio duplo) e troca o texto.
export default function BotaoEnviar({
  children,
  textoEnviando = "Salvando...",
  variante = "primario",
  className,
}: {
  children: ReactNode;
  textoEnviando?: string;
  variante?: "primario" | "perigo";
  className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className={clsx(
        "inline-flex items-center justify-center rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors disabled:cursor-not-allowed disabled:opacity-70",
        variante === "primario" ? "bg-marca hover:bg-marca-escura" : "bg-red-600 hover:bg-red-700",
        className,
      )}
    >
      {pending ? textoEnviando : children}
    </button>
  );
}
