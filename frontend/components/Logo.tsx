import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";

// next/image reserva o espaço da imagem (width/height) antes de ela carregar,
// então o layout não "pula". SVG é servido como está, sem otimização.
export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 font-semibold text-marca">
      <Image src="/logo.svg" alt="" width={32} height={32} preload />
      <span className="text-lg tracking-tight">{SITE.nome}</span>
    </Link>
  );
}
