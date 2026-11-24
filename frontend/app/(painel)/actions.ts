"use server";

import { redirect } from "next/navigation";
import { apagarSessao } from "@/lib/sessao";

// O JWT não fica guardado em lugar nenhum da API (ela é stateless), então
// "sair" é só apagar o cookie: sem ele, o navegador não tem mais o token.
export async function sair() {
  await apagarSessao();
  redirect("/login");
}
