import clsx from "clsx";
import type { ReactNode } from "react";

export default function Alerta({
  tipo = "erro",
  children,
}: {
  tipo?: "erro" | "aviso" | "sucesso";
  children: ReactNode;
}) {
  return (
    <p
      role={tipo === "erro" ? "alert" : "status"}
      className={clsx(
        "rounded-lg border px-4 py-3 text-sm",
        tipo === "erro" && "border-red-200 bg-red-50 text-red-700",
        tipo === "aviso" && "border-amber-200 bg-amber-50 text-amber-800",
        tipo === "sucesso" && "border-emerald-200 bg-emerald-50 text-emerald-800",
      )}
    >
      {children}
    </p>
  );
}
