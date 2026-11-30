import NaoEncontrado from "@/components/NaoEncontrado";

export default function ClienteNaoEncontrado() {
  return <NaoEncontrado oQue="Cliente" voltar={{ href: "/clientes", rotulo: "Ver todos os clientes" }} />;
}
