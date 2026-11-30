import NaoEncontrado from "@/components/NaoEncontrado";

export default function ProcessoNaoEncontrado() {
  return <NaoEncontrado oQue="Processo" voltar={{ href: "/processos", rotulo: "Ver todos os processos" }} />;
}
