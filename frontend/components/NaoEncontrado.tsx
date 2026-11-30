import BotaoLink from "@/components/BotaoLink";

// Conteúdo dos not-found.tsx do painel: aparece dentro do layout logado,
// quando a página chama notFound() (registro que não existe na API).
export default function NaoEncontrado({ oQue, voltar }: { oQue: string; voltar: { href: string; rotulo: string } }) {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="text-sm font-semibold text-destaque">Erro 404</p>
      <h1 className="mt-2 text-2xl font-bold text-marca-escura">{oQue} não encontrado</h1>
      <p className="mt-3 text-sm text-slate-600">Ele pode ter sido excluído, ou o endereço está errado.</p>
      <BotaoLink href={voltar.href} className="mt-6">
        {voltar.rotulo}
      </BotaoLink>
    </div>
  );
}
