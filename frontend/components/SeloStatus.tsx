import clsx from "clsx";
import { ROTULO_STATUS } from "@/lib/formatar";
import type { StatusProcesso } from "@/lib/tipos";

const CORES: Record<StatusProcesso, string> = {
  ativo: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  arquivado: "bg-slate-100 text-slate-700 ring-slate-500/20",
  encerrado: "bg-amber-50 text-amber-800 ring-amber-600/20",
};

export default function SeloStatus({ status }: { status: StatusProcesso }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset",
        CORES[status],
      )}
    >
      {ROTULO_STATUS[status]}
    </span>
  );
}
