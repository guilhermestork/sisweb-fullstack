// Formato dos dados que a API devolve (ver backend/src/services).
// As datas chegam como texto ISO, porque o JSON não tem tipo de data.
// Este arquivo não tem nada de servidor: Client Components também importam.

// Formato de erro da API: { erro, detalhes?: [{ campo, mensagem }] }
export type DetalheErro = { campo: string; mensagem: string };

export const STATUS_PROCESSO = ["ativo", "arquivado", "encerrado"] as const;
export type StatusProcesso = (typeof STATUS_PROCESSO)[number];

export type Usuario = {
  id: number;
  nome: string;
  email: string;
  criadoEm?: string;
};

// Cliente ou usuário resumido, como vem dentro de um processo.
export type Referencia = {
  id: number;
  nome: string;
};

export type Cliente = {
  id: number;
  nome: string;
  cpf: string;
  email: string | null;
  telefone: string | null;
  criadoEm: string;
};

// GET /clientes: cada cliente vem com a quantidade de processos.
export type ClienteNaLista = Cliente & {
  _count: { processos: number };
};

// GET /clientes/:id: o cliente vem com a lista resumida dos processos.
export type ClienteComProcessos = Cliente & {
  processos: { id: number; numero: string; status: StatusProcesso }[];
};

// Campos do formulário de cliente (POST /clientes).
export const CAMPOS_CLIENTE = ["nome", "cpf", "email", "telefone"] as const;
export type CampoCliente = (typeof CAMPOS_CLIENTE)[number];

// Campos do formulário de processo (os mesmos nomes do corpo que a API espera).
export const CAMPOS_PROCESSO = ["numero", "vara", "comarca", "clienteId", "status"] as const;
export type CampoProcesso = (typeof CAMPOS_PROCESSO)[number];

export type Processo = {
  id: number;
  numero: string;
  vara: string;
  comarca: string;
  status: StatusProcesso;
  clienteId: number;
  usuarioId: number;
  criadoEm: string;
  atualizadoEm: string;
  cliente: Referencia;
  usuarioResponsavel: Referencia;
};
