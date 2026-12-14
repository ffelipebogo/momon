# Decisões

## Produto

O nome é Momon. Monju é só referência de organização e de funções. Marca, texto e visual são próprios.

O Momon é um diário. Não diagnostica, não prescreve, não calcula dose e não sugere mudança de tratamento.

Três escolhas do quiz do Monju tinham ficado de fora porque pareciam prescrição, conta de dose ou previsão. A exclusão foi revertida: o que se grava continua sendo o que a pessoa escolheu ou escreveu. A lista não indica um remédio, o botão não calcula uma dose e a velocidade não prevê uma data.

- Medicação, no começo e no cadastro do tratamento: a pessoa escolhe um nome da lista (Mounjaro, Ozempic, Zepbound, Retatrutida, Wegovy, TG, Rybelsus, LipoLass, Trulicity, Saxenda, Victoza, Olire, Semaglutida composta, Tirzepatida composta, Liraglutida composta) ou Outro, e nesse caso escreve o nome. O valor guardado é o texto do nome, no campo que já existe.
- Dose, além do texto livre: atalhos de 2,5, 5, 7,5, 10, 12,5 e 15 mg, mais dose personalizada e ainda não sei. O atalho só preenche o mesmo texto da dose anotada, no medicamento e na aplicação. Não há tabela de subida nem conta de seringa.
- Velocidade da meta: preferência opcional ao lado da meta de peso, no começo e no perfil. Diz o ritmo que a pessoa quer, sem semanas, sem quilos por semana e sem mudar o gráfico. A coluna opcional é `profiles.goal_pace` (`unhurried`, `own_pace`, `faster` ou nulo), na migration `20261212010000_goal_pace.sql`. A pessoa precisa rodar esse SQL antes de salvar o ritmo.

A frequência em palavras permanece: diária, semanal, a cada duas semanas, mensal, outro ou ainda não sei. Entra no texto de frequência que já existe.

A contagem até a próxima aplicação tinha ficado de fora. O Jailson pediu para reverter: a tela mostra quanto falta a partir da frequência em palavras e da data da última aplicação. Diária soma um dia, semanal sete, a cada duas semanas quatorze e mensal um mês. Outro e ainda não sei não definem intervalo, então não há contagem. A conta não indica dose nem manda aplicar.

Nutrição por foto: a pessoa envia a foto do prato na alimentação. Um adaptador pode estimar calorias e proteína. Esses números, quando existirem, são estimativa, não medição, e só preenchem o campo que a pessoa deixou vazio. Hoje o adaptador não chama modelo nenhum e não inventa valor. A foto fica no registro. Falta ligar um modelo de visão e a chave dele no adaptador `estimateMealPhoto`.

Sintomas: o registro escolhe o sintoma e a intensidade de 1 a 5, de bem leve a muito forte, com data e hora. A linha do tempo do relatório mostra essa intensidade ao lado das aplicações e continua dizendo que a ordem é a data, não a causa.

Progresso: a página reúne peso, medidas com o nome que a pessoa der, fotos com data, o ritmo dos pesos anotados e a data em que esse ritmo chegaria na meta. Isso reverte a exclusão do prazo até a meta, a pedido do Jailson, no mesmo sentido da contagem e da foto. A data é a projeção dos registros. Se os pesos não apontam para a meta, não há data. Não há faixa de bula.

Cardápio: refeições com nome, calorias e proteína que a pessoa cadastrou, metas de caloria e proteína que ela define, e combinações só com esses números. O que ela marca como comido entra na alimentação com os valores da ficha. Não há base externa nem número inventado.

## Seção Recursos do Monju

A seção `#recursos` descreve seis recursos. Entra no Momon só o que a pessoa anota. Conta, previsão e orientação ficam de fora.

- Doses: o diário guarda o histórico, a dose anotada, o local, a frequência em palavras e a contagem até a próxima aplicação. Não entra nível do remédio no corpo nem conta de seringa.
- Nutrição: a refeição continua na descrição da pessoa. A foto pode ser anexada. A estimativa por imagem só entra quando o adaptador estiver ligado, e é marcada como estimativa. Não entra código de barras, voz nem meta de proteína calculada pelo peso.
- Sintomas: a anotação, a intensidade de 1 a 5 e a contagem dos últimos 30 dias permanecem. A lista não liga o sintoma à dose.
- Progresso: peso, medidas nomeadas, fotos com data, ritmo dos pesos anotados e data projetada da meta. A preferência de ritmo do perfil não entra nessa conta.
- Cardápio: refeições e metas que a pessoa cadastra, com sugestão só desses números. Não sugere alimento de fora.
- Monju IA: fica de fora. Responder sobre enjoo, alimentação ou treino a partir do tratamento é orientação. Na seção o título é Monju IA.

A interface é em português. Há uma conta por pessoa. Não há painel administrativo, rede social, compartilhamento público nem organização com vários membros.

## Stack

Next.js 16 (App Router), TypeScript strict, Tailwind CSS 4 e shadcn/ui sobre Radix. Radix entra porque diálogo, select e sheet precisam de acessibilidade pronta; copiar o componente para o repositório evita um kit fechado.

Não entram GSAP, Three.js nem Lottie. Layout e transições ficam no CSS. O gráfico de peso é um SVG com os pontos registrados. Recharts fica para quando houver mais de uma série; uma linha só não justifica a biblioteca.

Os formulários usam Zod no servidor. React Hook Form ficou de fora porque o `useActionState` já guarda o estado do formulário.

## Dados e cache

Nada de saúde é persistido em `localStorage`. A persistência começa na fase 2, no Supabase.

Cache Components fica ligado: o dado é dinâmico até alguém optar por `use cache`. Registro de saúde, sessão e resposta autenticada não entram em `use cache`. Ver `docs/adr/0001-rls-e-a-fronteira-de-acesso.md`.

Datas são gravadas em `timestamptz` e mostradas no fuso da conta. O padrão inicial é `America/Sao_Paulo`.

A meta de hidratação fica no perfil, em mililitros, porque é um número que a pessoa escolhe, não um registro.

Os registros apontam para o perfil, e o perfil aponta para `auth.users`. Apagar a conta apaga o diário em cascata. O `user_id` gravado pelo cliente só passa se for `auth.uid()`. Aplicação só aponta para medicamento da mesma conta. Registro de sintoma só aponta para o catálogo comum ou para um sintoma da própria conta.

O catálogo comum de sintomas nasce na migration. Uma conta não altera nem apaga esses nomes. Um sintoma pessoal grava o id da sessão no servidor: a coluna não tem valor padrão, porque o catálogo comum fica com ela vazia. Sem a política, um insert sem dono viraria sintoma de todo mundo.

O proxy renova a sessão, manda o navegador não cachear a resposta autenticada e desvia quem não entrou das rotas privadas. A autorização continua no servidor, com `getClaims()`, não no proxy sozinho. Sem o RLS, alguém com a chave publicável leria o diário de outra conta só trocando o id. As políticas recusam isso.

## Visual

Papel premium: papel quente, superfícies sólidas, bordas finas e sombras curtas. Fraunces nos títulos e nos números grandes, Figtree na interface (400, 500 e 600). O tema é sempre claro: `next-themes` fica com `forcedTheme="light"`, mesmo com o sistema no escuro. Os tokens de `.dark` (carvão quente) continuam em `globals.css`, sem uso, para quando houver uma escolha de tema.

Não há vidro nem `backdrop-filter`. A direção de vidro (B) foi testada e trocada pela A: num diário de saúde, contraste estável e leitura vêm antes do efeito, e superfícies sólidas não pesam em aparelho fraco. Os tokens ficam em `globals.css`:

- `surface`: cards, painéis de formulário e listas.
- `surface-float`: blocos que se destacam da página (moldura de entrar e de começar).
- `surface-overlay`: diálogo, sheet, popover e toast.
- `surface-control`: botão secundário; o fundo aquece no hover e afunda no clique.
- `btn-solid`: ação principal, verde mineral com um fio de luz no topo; escurece no hover (`--primary-hover`).

Sombras são variáveis (`--shadow-surface`, `--shadow-raised`, `--shadow-overlay`) e somem na impressão. A borda dos campos (`--input`) tem contraste de 3:1 com o fundo; a borda das superfícies é só divisória.

Misturas com `transparent` usam `color-mix(in srgb, …)`. Em `oklch`, o Chrome perde o matiz e a cor puxa para o vermelho.

No desktop, a barra lateral lista todas as páginas em grupos (Registrar, Acompanhar, Conta); o item ativo é uma folha clara com ícone verde. No celular, a barra inferior tem quatro atalhos (Início, Dose, Comer, Peso) mais "Mais", que abre o mesmo menu completo numa sheet. Peso, medidas e fotos são páginas separadas.

O Início segue a direção A: uma faixa "Hoje" com dose, água e peso lado a lado, depois "Anotar agora" (atalhos) e "Acompanhar" (lista com contagens).

A partir de 1280px, as páginas de registro usam duas colunas (`Workspace`): o formulário à esquerda e o histórico à direita. Filtros de período e lista são um controle segmentado (`SegmentedNav`), não uma fileira de botões.

Espaçamento e breakpoints usam a escala do Tailwind. Raio base de 10px. O botão padrão tem 44px de altura para toque.

## O que ficou de fora de propósito

A conta entra por e-mail e senha. Se a confirmação de e-mail estiver ligada, o cadastro mostra que o link foi enviado e não finge que a pessoa já entrou. Neste projeto de desenvolvimento a confirmação está desligada, então o cadastro já devolve a sessão. O link de redefinição passa por `/auth/callback`. Em produção, `requestOrigin()` usa `NEXT_PUBLIC_APP_URL` (ex.: `https://momon-theta.vercel.app`). No painel do Supabase (Authentication → URL Configuration): Site URL = essa URL pública; Redirect URLs devem incluir `https://momon-theta.vercel.app/**` e `http://localhost:3000/**`. Se o Site URL ficar em localhost e o redirectTo for recusado, o e-mail sai com localhost.

Microinteração fica no CSS. Não entrou biblioteca de movimento: GSAP, Motion, Lottie e Three.js não têm o que fazer aqui que uma transição de CSS não faça. A entrada das páginas (`enter`), o indicador da barra e o hover dos controles são CSS e respeitam `prefers-reduced-motion`. Aviso fixo do diário é uma nota, não um alerta que interrompe o leitor de tela. Quem pede menos movimento não vê o deslocamento do botão nem o ícone girando.

Figtree e Fraunces carregam só os pesos 400 e 500, com troca imediata. Os testes de data e de validação usam o test runner do Node. Playwright e o pacote do Lighthouse ficaram de fora: o primeiro seria dependência nova, e o segundo rodou uma vez com `npx` na página pública.

A barra inferior no celular fica com quatro atalhos e o menu "Mais". Todas as funções também estão na lateral do desktop. Lembrete aparece no diário. O app pode ser instalado, e o service worker só guarda ícone e arquivos de `/_next/static`. Página, documento e rota autenticada vão à rede e não entram no cache. Aviso push do navegador continua de fora: exigiria chave e permissão, e a tela de lembretes já diz que o celular não é avisado. O PDF do relatório é a impressão do navegador. Uma biblioteca de PDF só repetiria a página.
