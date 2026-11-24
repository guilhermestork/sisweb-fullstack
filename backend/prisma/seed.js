// Dados de demonstração: um usuário, alguns clientes e processos fictícios.
//
// Uso: npm run db:seed (lê o DATABASE_URL do .env)
// Contra outro banco: DATABASE_URL="postgresql://..." npm run db:seed
//
// Pode rodar quantas vezes quiser: cada registro é buscado pelo seu campo
// único (e-mail, CPF ou número) e só é criado se ainda não existir.
// Não roda sozinho no db:reset, para o roteiro da Etapa 1 continuar
// começando com o banco vazio.
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const USUARIO_DEMO = {
  nome: 'Usuária Demonstração',
  email: 'demo@escritorio.com',
  senha: 'demo1234',
};

const CLIENTES = [
  { nome: 'Ana Beatriz Souza', cpf: '52998224725', email: 'ana.souza@exemplo.com', telefone: '(48) 99123-4567' },
  { nome: 'Carlos Eduardo Lima', cpf: '11144477735', email: 'carlos.lima@exemplo.com' },
  { nome: 'Fernanda Rocha', cpf: '39053344705', telefone: '(48) 98877-6655' },
  { nome: 'João Pedro Martins', cpf: '71460238001', email: 'joao.martins@exemplo.com', telefone: '(47) 99654-3210' },
  { nome: 'Luíza Andrade', cpf: '85351346893' },
];

// clienteCpf liga cada processo ao seu cliente sem depender dos ids.
const PROCESSOS = [
  { numero: '5012345-67.2026.8.24.0023', vara: '1ª Vara Cível', comarca: 'Florianópolis', status: 'ativo', clienteCpf: '52998224725' },
  { numero: '5023456-78.2025.8.24.0023', vara: 'Vara de Família', comarca: 'Florianópolis', status: 'encerrado', clienteCpf: '52998224725' },
  { numero: '5034567-89.2026.8.24.0045', vara: '2ª Vara Cível', comarca: 'Palhoça', status: 'ativo', clienteCpf: '11144477735' },
  { numero: '0801234-12.2024.8.24.0064', vara: 'Juizado Especial Cível', comarca: 'São José', status: 'arquivado', clienteCpf: '39053344705' },
  { numero: '5045678-90.2026.8.24.0038', vara: '3ª Vara Cível', comarca: 'Joinville', status: 'ativo', clienteCpf: '71460238001' },
  { numero: '5056789-01.2026.8.24.0008', vara: 'Vara da Fazenda Pública', comarca: 'Blumenau', status: 'ativo', clienteCpf: '71460238001' },
];

async function main() {
  const usuario = await prisma.usuario.upsert({
    where: { email: USUARIO_DEMO.email },
    update: {},
    create: {
      nome: USUARIO_DEMO.nome,
      email: USUARIO_DEMO.email,
      senhaHash: await bcrypt.hash(USUARIO_DEMO.senha, 10),
    },
  });

  const idPorCpf = {};
  for (const cliente of CLIENTES) {
    const salvo = await prisma.cliente.upsert({
      where: { cpf: cliente.cpf },
      update: {},
      create: cliente,
    });
    idPorCpf[cliente.cpf] = salvo.id;
  }

  for (const { clienteCpf, ...processo } of PROCESSOS) {
    await prisma.processo.upsert({
      where: { numero: processo.numero },
      update: {},
      create: { ...processo, clienteId: idPorCpf[clienteCpf], usuarioId: usuario.id },
    });
  }

  console.log(
    `Seed concluído: ${CLIENTES.length} clientes e ${PROCESSOS.length} processos. ` +
      `Login de demonstração: ${USUARIO_DEMO.email} / ${USUARIO_DEMO.senha}`,
  );
}

main()
  .catch((erro) => {
    console.error(erro);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
