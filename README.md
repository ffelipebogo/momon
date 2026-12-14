# Momon

Diário pessoal de peso, alimentação, hidratação, medicamentos e sintomas. Cada conta vê só os próprios registros. O Momon não diagnostica e não prescreve.

Esta versão tem a conta, o perfil, peso, alimentação, água, medicamentos, aplicações, sintomas, lembretes e um relatório do período. O PDF do relatório sai pela impressão do navegador. O app pode ser instalado na tela de início; o diário não fica em cache no aparelho. Aviso no celular ainda não existe.

## Requisitos

- Node.js 20 ou mais recente
- npm

## Executar localmente

```bash
npm install
npm run dev
```

Abra `http://localhost:3000`.

## Variáveis de ambiente

Copie `.env.example` para `.env.local` se quiser fixar a URL pública.

As chaves do Supabase ficam em `.env.local`, que o Git ignora. Não commite esse arquivo. A chave `service_role` não entra no navegador.

## Scripts

```bash
npm run lint
npm run typecheck
npm run build
npm start
```

## Supabase

O projeto já tem URL e chave publicável em `.env.local`.

A migration `supabase/migrations/20261212000000_init.sql` cria as tabelas, os limites, o catálogo comum de sintomas e as políticas de isolamento. Ela já foi executada neste projeto. Num projeto novo:

1. Abra o SQL Editor do projeto no painel do Supabase.
2. Cole o conteúdo da migration e rode.
3. Desligue a confirmação de e-mail no projeto de desenvolvimento.
4. Rode `npm run test:isolation`.

O teste cria duas contas, grava um peso e um medicamento numa delas e verifica que a outra não lê, não altera, não apaga e não se vincula a esses registros. A confirmação de e-mail, se estiver ligada, impede o teste de obter sessão. No projeto de desenvolvimento, desligue a confirmação só enquanto for testar, ou confirme as duas contas no painel.

Apagar a conta no Auth apaga o perfil e os registros. A chave `service_role` não entra no aplicativo.

## Conta

Rotas públicas: `/entrar`, `/criar-conta`, `/recuperar-senha`, `/redefinir-senha`. O retorno do e-mail passa por `/auth/callback`. No painel do Supabase, a URL de redirecionamento local é `http://localhost:3000/auth/callback`.

Depois do cadastro a pessoa completa o perfil em `/comecar`. Dá para pular. Nome, meta e um peso inicial, se forem preenchidos, aparecem no início. O Momon só guarda o que foi anotado.

## Estado

Veja `IMPLEMENTATION_STATUS.md` para o que já foi feito e o que depende de você. Decisões em `DECISIONS.md`. Vocabulário em `GLOSSARY.md`.
