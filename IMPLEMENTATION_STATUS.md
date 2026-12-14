# Estado da implementação

## Concluída

### Fase 0 — Descoberta

Repositório vazio. Stack escolhida e registrada em `DECISIONS.md`. Vocabulário em `GLOSSARY.md`.

### Fase 1 — Fundação e design system

- Next.js 16.5.1, React 19.3.1, TypeScript strict, Tailwind CSS 4.3.3
- shadcn/ui (Radix): botão, campo, label, card, diálogo, sheet, abas, badge, tooltip, skeleton, toast, separador, alerta, textarea, select
- Tokens de cor, tipo (Fraunces + Figtree), raio e estados
- Landing pública e casca do aplicativo: início, peso, alimentação, tratamento, perfil
- Barra inferior no celular, sidebar a partir de 768px
- `robots.txt` e sitemap só com a página pública

### Fase 2 — Supabase, banco e segurança

- Clientes de browser e servidor, proxy de sessão e migration com RLS
- Nove tabelas no projeto; a chave anônima não lê nenhuma
- Duas contas de teste: uma não lê, não altera, não apaga e não se vincula aos registros da outra

### Fase 3 — Conta e perfil

- Cadastro, entrada, saída, recuperação e redefinição de senha
- Sessão no servidor e rotas privadas desviadas para `/entrar`
- Perfil criado no cadastro, onboarding em `/comecar` e edição em `/perfil`
- Início mostra nome, último peso e meta quando existem

### Peso e medidas (primeiro módulo da fase 4)

- Criar, editar e excluir registros de peso, com medidas e observação opcionais
- Histórico, filtro de 7, 30 e 90 dias, e gráfico só com os pontos registrados
- Comparação entre peso inicial, atual e meta

### Medicamentos

- Cadastrar, editar e excluir o que a pessoa anota, com aviso de que não é prescrição
- Filtro entre todos e os que estão em uso

### Aplicações

- Registrar, editar e excluir uma aplicação no medicamento da mesma conta
- Data e hora, local e observação opcionais; a dose é o texto anotado, sem cálculo
- Apagar o medicamento apaga as aplicações dele

### Alimentação, água, sintomas e lembretes

- Refeição com descrição própria; calorias e nutrientes só se a pessoa informar, e o resumo do dia diz quantas refeições tinham valor
- Água com atalhos, volume livre, meta do perfil e total do dia
- Sintoma do catálogo ou criado na conta, intensidade de 1 a 5 e contagem dos últimos 30 dias
- Lembrete guardado no diário, sem aviso do navegador

### Relatório (fase 5, primeira entrega)

- Período de 7, 30, 90 dias ou tudo, com peso, medidas informadas, alimentação, água, aplicações e sintomas
- Gráfico de peso reaproveitado; o botão abre a impressão do navegador para salvar PDF

### Fase 6 — PWA

- Manifesto com nome, ícones 192 e 512, tema `#1F6B5C` e `display: standalone`
- Service worker ativo em produção. Documento e rota autenticada vão à rede. O cache guarda só `/_next/static` e `/pwa-icon`
- O navegador pode instalar na tela de início. No Safari, o caminho continua sendo Compartilhar e Adicionar à Tela de Início
- Um worker novo assume o controle. Se já havia um, a página recarrega

Ficou de fora da fase 6: aviso push, cache do diário e uso offline dos registros.

### Fase 7 — Refinamento visual e acessibilidade

- Páginas públicas, de conta e do diário revisadas. A hierarquia ficou em um título e seções: os cartões do início e os três pontos da landing são títulos de seção; o estado vazio deixa de ser um título extra
- Títulos com a mesma escala e entrelinha. O intervalo entre seções do diário ficou em 12. O texto quebra sem estourar a largura
- Cartões do início e links de texto mudam de cor ao passar o mouse ou receber foco. A navegação faz o mesmo
- Excluir mostra a pergunta num bloco destacado. O foco vai para essa pergunta e volta ao botão ao cancelar. Peso, medicamento e aplicação usam o mesmo bloco
- Contraste do texto secundário medido: cerca de 5,9 no claro e 7,8 no escuro. Avisos fixos deixaram de ser alerta interruptivo. Fechar de diálogo e gaveta está em português
- O atalho “Ir para o conteúdo” leva o foco para a área principal. “Carregando…” é um status. O gráfico de peso tem título. A barra de água é uma barra de progresso
- Movimento reduzido já zerava animações no CSS. O clique do botão e o ícone de espera só animam quando o sistema permite
- Sem overflow em 360, 390, 430, 768, 1024, 1280 e 1440. Abaixo de 768 px a barra inferior; a partir daí, a sidebar

### Comparação com o Monju, só o diário

- A última aplicação aparece no medicamento e no início, com data e o texto anotado. Não há cálculo da próxima dose
- O relatório lista medicamento, dose anotada e data de cada aplicação, os sintomas e uma linha do tempo. A linha diz que a ordem é a data, não uma causa
- O lembrete usa a data que a pessoa escolhe e repete que não há aviso no celular
- O IMC na tela de peso e no relatório é a conta da altura e do peso. Sem faixa de bula

### Seção Recursos do Monju

- Doses: a contagem até a próxima aplicação usa a frequência em palavras e a última aplicação, no medicamento e no início. Outro e ainda não sei não geram intervalo. Nível no corpo e seringa ficam de fora
- Nutrição por foto: a alimentação aceita a foto. O adaptador ainda não chama um modelo e não inventa caloria nem proteína. A estimativa, quando existir, preenche só o campo vazio e é marcada como estimativa
- Sintomas: escolha do sintoma, intensidade de 1 a 5 e histórico com data e hora já existiam. A linha do tempo do relatório agora mostra a intensidade e segue sem dizer que a aplicação causou o sintoma
- Progresso: a página de peso reúne medidas nomeadas, fotos com data, ritmo dos pesos anotados e data projetada da meta. Sem dois pesos, sem meta ou com o peso indo para o outro lado, não há data
- Cardápio: metas e refeições que a pessoa cadastra, sugestão só com esses números, e o consumo entra na alimentação
- Monju IA: não entrou. Seria orientação sobre o tratamento

Ficou de fora: dose na seringa, remédio no corpo, proteína, cardápio, foto, água calculada, prazo até a meta, quiz de plano e IA.

### Fase 8 — Performance e qualidade

- Build de produção passou. O maior arquivo de JavaScript tem cerca de 224 KB e é o runtime do Next
- Figtree e Fraunces só nos pesos 400 e 500, com `display: swap`. As fontes geradas ficam entre 10 KB e 36 KB
- Não há foto para otimizar. Ícone, ícone da Apple, ícones do PWA e imagem de compartilhamento já nascem como PNG no tamanho certo
- Relatório deixa de pedir colunas que não usa. Sintomas, alimentação em “tudo” e água em “tudo” recortam o dia na lista já carregada, sem uma segunda consulta
- Nenhuma dependência saiu. O pacote `shadcn` continua porque o CSS importa o arquivo dele. Não entrou Playwright, Lighthouse no `package.json`, Recharts nem biblioteca de PDF
- `npm test` cobre a volta da data no fuso de Brasília e os limites de peso, caloria e água, com o test runner do Node
- Lighthouse da página pública, no servidor de produção: performance, acessibilidade, boas práticas e SEO em 100. LCP 0,8 s, CLS 0, TBT 10 ms

Ficou de fora da fase 8: teste de ponta a ponta automatizado, Lighthouse das páginas com sessão, e o aviso de cerca de 30 KB de JavaScript antigo no chunk do Next. Tirar esse polyfill mudaria o navegador mínimo.

## Em andamento

Nada nesta etapa.

## Pendente

- Fase 5, além do relatório já entregue — consultas mais específicas. A fase 8 só tirou consulta repetida; não criou recorte novo.
- Fase 9 — produção. Domínio, Supabase de produção, deploy, e-mail transacional, privacidade e exclusão de conta continuam de fora.
- Telas do quiz revertido em `DECISIONS.md`: lista de medicação com Outro, atalhos de miligrama mais texto livre, ritmo opcional da meta e frequência em palavras. Estão no começo, no perfil e no tratamento. O ritmo só grava depois da migration `20261212010000_goal_pace.sql`.

## Testes

| Verificação | Resultado |
| --- | --- |
| `npm test` | passou: 6 testes de data e validação |
| `npm run lint` | passou |
| `npm run typecheck` | passou |
| `npm run build` | passou, com o proxy de sessão |
| Lighthouse da página pública | 100 em performance, acessibilidade, boas práticas e SEO |
| Fase 7, telas | início, peso, alimentação, água, sintomas e a landing sem overflow em 360–1440; atalho de teclado leva o foco ao conteúdo; excluir foca a pergunta |
| Telas no servidor de produção | início, sintomas, alimentação, água e relatório abrem com o peso de 74,5 kg e o vazio dos outros módulos |
| Tabelas no projeto | as nove existem; a chave anônima recebe permissão negada |
| `npm run test:isolation` | passou: leitura, alteração, exclusão e vínculo cruzado bloqueados |
| Landing em claro, 1920px | sem overflow |
| Landing e início em 390px e 360px | barra inferior visível, rótulos cabem, sem overflow |
| Início em 768px e 1280px | sidebar no lugar da barra inferior, sem overflow |
| Navegação | landing → criar conta → começar → início → perfil → sair → `/peso` volta para entrar → entrar de novo mantém o diário |
| Confirmação de e-mail | desligada neste projeto; o cadastro entra direto. O formulário de link existe, a caixa de entrada não foi aberta |
| Onboarding no celular, 390px e 360px | sem overflow; barra inferior com os cinco rótulos |
| Landing no desktop | entrar e criar conta no lugar do atalho antigo |
| Peso | criar, editar, filtrar 7 dias, excluir com confirmação; peso 0 é recusado; início acompanha o registro mais recente |
| Medicamento | cadastro, data inválida mantém o texto, edição, filtro em uso, exclusão; início volta a zero |
| Aplicação | registrar no medicamento, horário em pt-BR, editar, dose longa recusada com o texto mantido, excluir com confirmação; apagar o medicamento esvazia o diário; 390px sem overflow |
| Alimentação | refeição sem caloria não inventa total; caloria fora do limite mantém o texto; 120 kcal entram no resumo; exclusão; 390px sem overflow |
| Água | atalho de 200 ml atualiza o total contra a meta de 1800; volume de 6000 ml é recusado; exclusão; 390px sem overflow |
| Sintomas | nome repetido do catálogo é recusado; anotação de náusea entra na contagem; sintoma pessoal e a anotação dele saem juntos ao apagar o nome |
| Lembretes | água, todo dia, aparece no início; a tela diz que não há aviso do celular; exclusão; 390px sem overflow |
| Relatório | 30 e 7 dias mostram o peso real e o vazio dos outros módulos; gráfico presente; botão de imprimir; 390px sem overflow |
| PWA | manifesto, ícones PNG e service worker no servidor de produção; depois de abrir o início, o cache tinha CSS, JS, fonte e ícone, e nenhuma rota do diário |

## Problemas

Nenhum bloqueio de build. O indicador de desenvolvimento do Next fica no canto superior direito para não cobrir a barra inferior.

## Depende de você

Nada no momento. A confirmação de e-mail está desligada neste projeto de desenvolvimento. Ficaram contas de teste no Auth: as duas do isolamento, sem registros, e duas da fase 3 (`momon.fase3…@gmail.com`). A chave `service_role` continua só no painel. Se um link de redefinição for recusado, autorize `http://localhost:3000/auth/callback` nas URLs de redirecionamento.
