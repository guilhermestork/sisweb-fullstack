// Mostrado na hora enquanto o Server Component espera a API (em produção, o
// Render gratuito pode levar alguns segundos para acordar).
export default function Carregando() {
  return (
    <div aria-busy="true" aria-label="Carregando processos" className="animate-pulse">
      <div className="h-8 w-40 rounded bg-slate-200" />
      <div className="mt-3 h-4 w-80 max-w-full rounded bg-slate-200" />
      <div className="mt-10 space-y-3">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="h-12 rounded-lg bg-slate-200" />
        ))}
      </div>
    </div>
  );
}
