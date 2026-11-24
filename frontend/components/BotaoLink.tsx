import clsx from "clsx";
import Link from "next/link";
import type { ComponentProps } from "react";

const VARIANTES = {
  primario: "bg-marca text-white hover:bg-marca-escura",
  secundario: "border border-marca/30 bg-white text-marca hover:bg-marca-clara",
  discreto: "text-marca hover:bg-marca-clara",
};

type Props = ComponentProps<typeof Link> & {
  variante?: keyof typeof VARIANTES;
};

// Link com cara de botão. Continua sendo um <Link>: navega sem recarregar a
// página e o Next pré-carrega a rota de destino.
export default function BotaoLink({ variante = "primario", className, ...props }: Props) {
  return (
    <Link
      className={clsx(
        "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-semibold transition-colors",
        VARIANTES[variante],
        className,
      )}
      {...props}
    />
  );
}
