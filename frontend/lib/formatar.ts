import type { StatusProcesso } from "@/lib/tipos";

export const ROTULO_STATUS: Record<StatusProcesso, string> = {
  ativo: "Ativo",
  arquivado: "Arquivado",
  encerrado: "Encerrado",
};

// O servidor da Vercel roda em UTC; sem o fuso fixo, uma data de 22h em
// Florianópolis apareceria como o dia seguinte.
const FORMATO_DATA = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export function formatarData(iso: string): string {
  return FORMATO_DATA.format(new Date(iso));
}

// "52998224725" → "529.982.247-25" (a API guarda só os dígitos).
export function formatarCpf(cpf: string): string {
  return cpf.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}

// Para a busca ignorar maiúsculas e acentos: "João" encontra "joao".
export function normalizar(texto: string): string {
  return texto.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}
