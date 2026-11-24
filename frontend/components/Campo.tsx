import clsx from "clsx";
import type { ComponentProps, ReactNode } from "react";

export const CLASSE_CONTROLE =
  "mt-1.5 w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-marca focus:ring-2 focus:ring-marca/20";

type Props = {
  id: string;
  rotulo: string;
  erro?: string;
  opcional?: boolean;
  // Para usar um <select> (ou outro controle) no lugar do <input>.
  children?: (props: { id: string; name: string; className: string; "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode;
} & Omit<ComponentProps<"input">, "id" | "name" | "children">;

// Rótulo + controle + mensagem de erro. O aria-describedby liga a mensagem ao
// campo, então o leitor de tela anuncia o erro junto com o campo.
export default function Campo({ id, rotulo, erro, opcional, children, className, ...props }: Props) {
  const idErro = `${id}-erro`;
  const comuns = {
    id,
    name: id,
    className: clsx(CLASSE_CONTROLE, erro ? "border-red-500" : "border-slate-300", className),
    ...(erro && { "aria-invalid": true as const, "aria-describedby": idErro }),
  };

  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {rotulo}
        {opcional && <span className="font-normal text-slate-500"> (opcional)</span>}
      </label>
      {children ? children(comuns) : <input {...comuns} {...props} />}
      {erro && (
        <p id={idErro} className="mt-1 text-xs text-red-600">
          {erro}
        </p>
      )}
    </div>
  );
}
